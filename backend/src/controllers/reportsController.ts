import { Request, Response } from 'express';
import { query } from '../config/database';
import { asyncHandler } from '../middleware/errorHandler';
import { AuthenticatedRequest } from '../middleware/auth';
import ExcelJS from 'exceljs';
import PDFDocument from 'pdfkit';
import { createObjectCsvWriter } from 'csv-writer';
import path from 'path';
import fs from 'fs';

// Generate comprehensive monthly report
export const generateMonthlyReport = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { month, year, format = 'pdf' } = req.query;
  
  if (!month || !year) {
    return res.status(400).json({ error: 'Month and year are required' });
  }

  const startDate = `${year}-${month}-01`;
  const endDate = `${year}-${month}-31`;

  // Fetch comprehensive data
  const [
    overviewData,
    categoryData,
    departmentData,
    slaData,
    satisfactionData,
    trendData
  ] = await Promise.all([
    // Overview statistics
    query(`
      SELECT 
        COUNT(*) as total_grievances,
        COUNT(CASE WHEN status = 'resolved' THEN 1 END) as resolved,
        COUNT(CASE WHEN status = 'closed' THEN 1 END) as closed,
        COUNT(CASE WHEN priority = 'high' OR priority = 'critical' THEN 1 END) as high_priority,
        AVG(CASE WHEN resolved_at IS NOT NULL THEN 
          EXTRACT(EPOCH FROM (resolved_at - created_at))/3600 
        END) as avg_resolution_hours
      FROM grievances 
      WHERE created_at BETWEEN $1 AND $2
    `, [startDate, endDate]),

    // Category breakdown
    query(`
      SELECT 
        category,
        COUNT(*) as count,
        COUNT(CASE WHEN status = 'resolved' THEN 1 END) as resolved,
        AVG(CASE WHEN resolved_at IS NOT NULL THEN 
          EXTRACT(EPOCH FROM (resolved_at - created_at))/3600 
        END) as avg_hours
      FROM grievances 
      WHERE created_at BETWEEN $1 AND $2
      GROUP BY category
      ORDER BY count DESC
    `, [startDate, endDate]),

    // Department performance
    query(`
      SELECT 
        d.name as department,
        COUNT(g.id) as assigned,
        COUNT(CASE WHEN g.status = 'resolved' THEN 1 END) as resolved,
        COUNT(CASE WHEN g.resolved_at <= g.sla_deadline THEN 1 END) as within_sla,
        AVG(CASE WHEN g.resolved_at IS NOT NULL THEN 
          EXTRACT(EPOCH FROM (g.resolved_at - g.created_at))/3600 
        END) as avg_hours
      FROM departments d
      LEFT JOIN grievances g ON d.id = g.assigned_department_id
      WHERE g.created_at BETWEEN $1 AND $2
      GROUP BY d.id, d.name
      ORDER BY assigned DESC
    `, [startDate, endDate]),

    // SLA compliance
    query(`
      SELECT 
        category,
        COUNT(*) as total,
        COUNT(CASE WHEN resolved_at <= sla_deadline THEN 1 END) as within_sla,
        COUNT(CASE WHEN resolved_at > sla_deadline THEN 1 END) as beyond_sla
      FROM grievances 
      WHERE created_at BETWEEN $1 AND $2 AND status IN ('resolved', 'closed')
      GROUP BY category
    `, [startDate, endDate]),

    // Citizen satisfaction
    query(`
      SELECT 
        AVG(rating) as avg_rating,
        COUNT(*) as total_feedback,
        COUNT(CASE WHEN rating >= 4 THEN 1 END) as satisfied
      FROM citizen_feedback cf
      JOIN grievances g ON cf.grievance_id = g.id
      WHERE g.created_at BETWEEN $1 AND $2
    `, [startDate, endDate]),

    // Daily trend
    query(`
      SELECT 
        DATE(created_at) as date,
        COUNT(*) as submitted,
        COUNT(CASE WHEN status = 'resolved' THEN 1 END) as resolved
      FROM grievances 
      WHERE created_at BETWEEN $1 AND $2
      GROUP BY DATE(created_at)
      ORDER BY date
    `, [startDate, endDate])
  ]);

  const reportData = {
    period: `${month}/${year}`,
    overview: overviewData.rows[0],
    categories: categoryData.rows,
    departments: departmentData.rows,
    sla: slaData.rows,
    satisfaction: satisfactionData.rows[0],
    trend: trendData.rows,
    generatedAt: new Date().toISOString(),
    generatedBy: req.user?.fullName || 'System'
  };

  switch (format) {
    case 'excel':
      return generateExcelReport(res, reportData);
    case 'csv':
      return generateCSVReport(res, reportData);
    case 'json':
      return res.json({ success: true, data: reportData });
    default:
      return generatePDFReport(res, reportData);
  }
});

// Generate Excel report
const generateExcelReport = async (res: Response, data: any) => {
  const workbook = new ExcelJS.Workbook();
  
  // Overview sheet
  const overviewSheet = workbook.addWorksheet('Overview');
  overviewSheet.addRow(['SevaPath Monthly Report']);
  overviewSheet.addRow(['Period:', data.period]);
  overviewSheet.addRow(['Generated:', new Date(data.generatedAt).toLocaleString()]);
  overviewSheet.addRow([]);
  
  overviewSheet.addRow(['Metric', 'Value']);
  overviewSheet.addRow(['Total Grievances', data.overview.total_grievances]);
  overviewSheet.addRow(['Resolved', data.overview.resolved]);
  overviewSheet.addRow(['Resolution Rate', `${Math.round((data.overview.resolved / data.overview.total_grievances) * 100)}%`]);
  overviewSheet.addRow(['Avg Resolution Time (hours)', Math.round(data.overview.avg_resolution_hours || 0)]);

  // Category sheet
  const categorySheet = workbook.addWorksheet('Categories');
  categorySheet.addRow(['Category', 'Total', 'Resolved', 'Resolution Rate', 'Avg Hours']);
  data.categories.forEach((cat: any) => {
    categorySheet.addRow([
      cat.category.replace('_', ' ').toUpperCase(),
      cat.count,
      cat.resolved,
      `${Math.round((cat.resolved / cat.count) * 100)}%`,
      Math.round(cat.avg_hours || 0)
    ]);
  });

  // Department sheet
  const deptSheet = workbook.addWorksheet('Departments');
  deptSheet.addRow(['Department', 'Assigned', 'Resolved', 'Resolution Rate', 'SLA Compliance']);
  data.departments.forEach((dept: any) => {
    deptSheet.addRow([
      dept.department,
      dept.assigned,
      dept.resolved,
      `${Math.round((dept.resolved / dept.assigned) * 100)}%`,
      `${Math.round((dept.within_sla / dept.assigned) * 100)}%`
    ]);
  });

  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', `attachment; filename="sevapath-report-${data.period.replace('/', '-')}.xlsx"`);
  
  await workbook.xlsx.write(res);
  res.end();
};

// Generate PDF report
const generatePDFReport = async (res: Response, data: any) => {
  const doc = new PDFDocument();
  
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="sevapath-report-${data.period.replace('/', '-')}.pdf"`);
  
  doc.pipe(res);

  // Header
  doc.fontSize(20).text('SevaPath Monthly Report', 50, 50);
  doc.fontSize(12).text(`Period: ${data.period}`, 50, 80);
  doc.text(`Generated: ${new Date(data.generatedAt).toLocaleString()}`, 50, 95);
  doc.text(`Generated by: ${data.generatedBy}`, 50, 110);

  // Overview section
  doc.fontSize(16).text('Overview', 50, 140);
  doc.fontSize(12);
  doc.text(`Total Grievances: ${data.overview.total_grievances}`, 50, 165);
  doc.text(`Resolved: ${data.overview.resolved}`, 50, 180);
  doc.text(`Resolution Rate: ${Math.round((data.overview.resolved / data.overview.total_grievances) * 100)}%`, 50, 195);
  doc.text(`Average Resolution Time: ${Math.round(data.overview.avg_resolution_hours || 0)} hours`, 50, 210);

  // Category breakdown
  doc.fontSize(16).text('Category Performance', 50, 240);
  let yPos = 265;
  data.categories.forEach((cat: any) => {
    doc.fontSize(12).text(
      `${cat.category.replace('_', ' ').toUpperCase()}: ${cat.count} total, ${cat.resolved} resolved (${Math.round((cat.resolved / cat.count) * 100)}%)`,
      50, yPos
    );
    yPos += 15;
  });

  doc.end();
};

// Generate CSV report
const generateCSVReport = async (res: Response, data: any) => {
  const csvData = data.categories.map((cat: any) => ({
    category: cat.category.replace('_', ' ').toUpperCase(),
    total: cat.count,
    resolved: cat.resolved,
    resolution_rate: Math.round((cat.resolved / cat.count) * 100),
    avg_hours: Math.round(cat.avg_hours || 0)
  }));

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', `attachment; filename="sevapath-report-${data.period.replace('/', '-')}.csv"`);
  
  const csvWriter = createObjectCsvWriter({
    path: '', // We'll write directly to response
    header: [
      { id: 'category', title: 'Category' },
      { id: 'total', title: 'Total' },
      { id: 'resolved', title: 'Resolved' },
      { id: 'resolution_rate', title: 'Resolution Rate (%)' },
      { id: 'avg_hours', title: 'Avg Hours' }
    ]
  });

  // Write CSV header
  res.write('Category,Total,Resolved,Resolution Rate (%),Avg Hours\n');
  
  // Write data
  csvData.forEach(row => {
    res.write(`${row.category},${row.total},${row.resolved},${row.resolution_rate},${row.avg_hours}\n`);
  });
  
  res.end();
};

// Generate real-time dashboard data
export const getDashboardMetrics = asyncHandler(async (req: Request, res: Response) => {
  const { timeframe = '24h' } = req.query;
  
  let interval = '1 hour';
  let dateFormat = 'HH24:MI';
  
  switch (timeframe) {
    case '7d':
      interval = '1 day';
      dateFormat = 'YYYY-MM-DD';
      break;
    case '30d':
      interval = '1 day';
      dateFormat = 'YYYY-MM-DD';
      break;
    case '1y':
      interval = '1 month';
      dateFormat = 'YYYY-MM';
      break;
  }

  const [realTimeStats, trendData, alertsData] = await Promise.all([
    // Real-time statistics
    query(`
      SELECT 
        COUNT(*) as total_today,
        COUNT(CASE WHEN created_at >= CURRENT_TIMESTAMP - INTERVAL '1 hour' THEN 1 END) as last_hour,
        COUNT(CASE WHEN status = 'submitted' THEN 1 END) as pending,
        COUNT(CASE WHEN priority = 'critical' AND status != 'resolved' THEN 1 END) as critical_pending
      FROM grievances 
      WHERE created_at >= CURRENT_DATE
    `),

    // Trend data
    query(`
      SELECT 
        TO_CHAR(created_at, $1) as period,
        COUNT(*) as count
      FROM grievances 
      WHERE created_at >= CURRENT_TIMESTAMP - INTERVAL $2
      GROUP BY TO_CHAR(created_at, $1)
      ORDER BY period
    `, [dateFormat, timeframe === '24h' ? '24 hours' : timeframe === '7d' ? '7 days' : timeframe === '30d' ? '30 days' : '1 year']),

    // System alerts
    query(`
      SELECT 
        'SLA Breach' as alert_type,
        COUNT(*) as count
      FROM grievances 
      WHERE sla_deadline < CURRENT_TIMESTAMP AND status NOT IN ('resolved', 'closed')
      UNION ALL
      SELECT 
        'High Priority Pending' as alert_type,
        COUNT(*) as count
      FROM grievances 
      WHERE priority IN ('high', 'critical') AND status = 'submitted'
    `)
  ]);

  res.json({
    success: true,
    data: {
      realTime: realTimeStats.rows[0],
      trend: trendData.rows,
      alerts: alertsData.rows,
      lastUpdated: new Date().toISOString()
    }
  });
});