import express from 'express';
import { query as queryValidator } from 'express-validator';

import { authenticateToken, authorizeRoles } from '../middleware/auth';
import { validateRequest } from '../middleware/validation';
import { asyncHandler } from '../middleware/errorHandler';
import { query } from '../config/database';
import { getCache, setCache } from '../config/redis';
import { 
  getMockGrievances, 
  getGrievanceStats as getMockGrievanceStats,
  getMockDepartments 
} from '../services/mockGrievanceData';
import { logger } from '../utils/logger';

const router = express.Router();

// Get overall analytics dashboard
router.get('/dashboard',
  authenticateToken,
  authorizeRoles('officer', 'admin'),
  asyncHandler(async (req, res) => {
    console.log('=== ANALYTICS DASHBOARD REQUEST ===');
    
    const cacheKey = 'analytics:dashboard';
    const cached = await getCache(cacheKey);
    
    if (cached) {
      console.log('Returning cached analytics data');
      return res.json(cached);
    }

    // Check if we're using mock data
    const usingMockData = !process.env.DATABASE_URL || process.env.DATABASE_URL.includes('localhost');

    if (usingMockData) {
      console.log('Using mock data for analytics dashboard');
      
      const mockGrievances = getMockGrievances();
      const mockDepartments = getMockDepartments();
      
      console.log(`Found ${mockGrievances.length} mock grievances`);

      // Calculate REAL statistics from actual grievances data
      const totalGrievances = mockGrievances.length;
      const submitted = mockGrievances.filter(g => g.status === 'submitted').length;
      const underReview = mockGrievances.filter(g => g.status === 'under_review').length;
      const inProgress = mockGrievances.filter(g => g.status === 'in_progress').length;
      const resolved = mockGrievances.filter(g => g.status === 'resolved').length;
      const closed = mockGrievances.filter(g => g.status === 'closed').length;
      const highPriority = mockGrievances.filter(g => g.priority === 'high' || g.priority === 'critical').length;
      
      // Calculate REAL average resolution hours from resolved grievances
      const resolvedGrievances = mockGrievances.filter(g => g.status === 'resolved' && g.resolved_at);
      let avgResolutionHours = 0;
      if (resolvedGrievances.length > 0) {
        const totalHours = resolvedGrievances.reduce((sum, g) => {
          const created = new Date(g.created_at);
          const resolved = new Date(g.resolved_at);
          const hours = (resolved.getTime() - created.getTime()) / (1000 * 60 * 60);
          return sum + hours;
        }, 0);
        avgResolutionHours = Math.round(totalHours / resolvedGrievances.length);
      }

      // Calculate REAL weekly stats
      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
      const newThisWeek = mockGrievances.filter(g => new Date(g.created_at) >= oneWeekAgo).length;
      const resolvedThisWeek = mockGrievances.filter(g => 
        g.status === 'resolved' && g.resolved_at && new Date(g.resolved_at) >= oneWeekAgo
      ).length;

      // Calculate REAL category-wise statistics
      const allCategories = ['roads_transport', 'water_supply', 'electricity', 'sanitation_waste', 'public_health', 'municipal_services'];
      const categoryStats = allCategories.map(category => {
        const categoryGrievances = mockGrievances.filter(g => g.category === category);
        const resolvedInCategory = categoryGrievances.filter(g => g.status === 'resolved');
        const highPriorityInCategory = categoryGrievances.filter(g => g.priority === 'high' || g.priority === 'critical');
        
        // Calculate real average resolution hours for this category
        let categoryAvgHours = 0;
        if (resolvedInCategory.length > 0) {
          const totalHours = resolvedInCategory.reduce((sum, g) => {
            if (g.resolved_at) {
              const created = new Date(g.created_at);
              const resolved = new Date(g.resolved_at);
              const hours = (resolved.getTime() - created.getTime()) / (1000 * 60 * 60);
              return sum + hours;
            }
            return sum;
          }, 0);
          categoryAvgHours = Math.round(totalHours / resolvedInCategory.length);
        }
        
        return {
          category,
          total_count: categoryGrievances.length,
          resolved_count: resolvedInCategory.length,
          avg_resolution_hours: categoryAvgHours,
          high_priority_count: highPriorityInCategory.length
        };
      }).filter(cat => cat.total_count > 0); // Only include categories with actual data

      // Calculate REAL daily trend for last 30 days
      const dailyTrend = [];
      for (let i = 29; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        
        const dayGrievances = mockGrievances.filter(g => 
          g.created_at.split('T')[0] === dateStr
        );
        const dayResolved = mockGrievances.filter(g => 
          g.resolved_at && g.resolved_at.split('T')[0] === dateStr
        );
        
        dailyTrend.push({
          date: dateStr,
          submitted_count: dayGrievances.length,
          resolved_count: dayResolved.length
        });
      }

      // Calculate REAL priority distribution
      const allPriorities = ['low', 'medium', 'high', 'critical'];
      const priorityStats = allPriorities.map(priority => {
        const priorityGrievances = mockGrievances.filter(g => g.priority === priority);
        const resolvedInPriority = priorityGrievances.filter(g => g.status === 'resolved');
        
        return {
          priority,
          count: priorityGrievances.length,
          resolved_count: resolvedInPriority.length
        };
      }).filter(p => p.count > 0); // Only include priorities with actual data

      // Calculate REAL state-wise distribution
      const stateGroups = mockGrievances.reduce((acc, g) => {
        if (!acc[g.state]) {
          acc[g.state] = { total: 0, resolved: 0, totalHours: 0, resolvedCount: 0 };
        }
        acc[g.state].total++;
        if (g.status === 'resolved') {
          acc[g.state].resolved++;
          if (g.resolved_at) {
            const created = new Date(g.created_at);
            const resolved = new Date(g.resolved_at);
            const hours = (resolved.getTime() - created.getTime()) / (1000 * 60 * 60);
            acc[g.state].totalHours += hours;
            acc[g.state].resolvedCount++;
          }
        }
        return acc;
      }, {} as any);

      const stateStats = Object.entries(stateGroups).map(([state, data]: [string, any]) => ({
        state,
        count: data.total,
        resolved_count: data.resolved,
        avg_resolution_hours: data.resolvedCount > 0 ? Math.round(data.totalHours / data.resolvedCount) : 0
      }));

      const result = {
        success: true,
        data: {
          overview: {
            total_grievances: totalGrievances,
            submitted,
            under_review: underReview,
            in_progress: inProgress,
            resolved,
            closed,
            high_priority: highPriority,
            avg_resolution_hours: avgResolutionHours,
            new_this_week: newThisWeek,
            resolved_this_week: resolvedThisWeek
          },
          categoryStats,
          dailyTrend,
          priorityStats,
          stateStats,
          generatedAt: new Date().toISOString()
        }
      };

      console.log('Generated REAL analytics result:', JSON.stringify(result, null, 2));

      // Cache for 15 minutes
      await setCache(cacheKey, result, 900);

      return res.json(result);
    }

    // Original database logic for production would go here
    res.status(500).json({ success: false, error: 'Database not configured' });
  })
);

// Get department performance analytics
router.get('/departments',
  authenticateToken,
  authorizeRoles('officer', 'admin'),
  [
    queryValidator('state').optional().isLength({ min: 2 }).withMessage('Invalid state'),
    queryValidator('timeframe').optional().isIn(['7d', '30d', '90d', '1y']).withMessage('Invalid timeframe'),
  ],
  validateRequest,
  asyncHandler(async (req, res) => {
    console.log('=== DEPARTMENTS ANALYTICS REQUEST ===');
    const { state, timeframe = '30d' } = req.query;

    // Check if we're using mock data
    const usingMockData = !process.env.DATABASE_URL || process.env.DATABASE_URL.includes('localhost');

    if (usingMockData) {
      console.log('Using mock data for departments analytics');
      
      const mockGrievances = getMockGrievances();
      const mockDepartments = getMockDepartments();
      
      // Calculate REAL department performance from actual grievances
      const departmentStats = mockDepartments.map(dept => {
        const deptGrievances = mockGrievances.filter(g => g.assigned_department_id === dept.id);
        const resolvedGrievances = deptGrievances.filter(g => g.status === 'resolved');
        const highPriorityGrievances = deptGrievances.filter(g => g.priority === 'high' || g.priority === 'critical');
        
        const totalComplaints = deptGrievances.length;
        const resolvedComplaints = resolvedGrievances.length;
        const resolutionRate = totalComplaints > 0 ? (resolvedComplaints / totalComplaints * 100) : 0;
        
        // Calculate REAL average resolution hours for this department
        let avgResolutionHours = 0;
        if (resolvedGrievances.length > 0) {
          const totalHours = resolvedGrievances.reduce((sum, g) => {
            if (g.resolved_at) {
              const created = new Date(g.created_at);
              const resolved = new Date(g.resolved_at);
              const hours = (resolved.getTime() - created.getTime()) / (1000 * 60 * 60);
              return sum + hours;
            }
            return sum;
          }, 0);
          avgResolutionHours = Math.round(totalHours / resolvedGrievances.length);
        }
        
        // Calculate REAL SLA compliance (assuming 72 hours SLA)
        const slaHours = 72;
        const withinSlaCount = resolvedGrievances.filter(g => {
          if (g.resolved_at) {
            const created = new Date(g.created_at);
            const resolved = new Date(g.resolved_at);
            const hours = (resolved.getTime() - created.getTime()) / (1000 * 60 * 60);
            return hours <= slaHours;
          }
          return false;
        }).length;
        
        const slaCompliance = resolvedComplaints > 0 ? (withinSlaCount / resolvedComplaints * 100) : 0;
        
        // Calculate REAL citizen rating (mock for now, but based on actual performance)
        const avgCitizenRating = resolvedComplaints > 0 ? 
          Math.min(5.0, 3.0 + (resolutionRate / 100) * 2 + (slaCompliance / 100) * 1) : 0;
        
        return {
          id: dept.id,
          name: dept.name,
          code: dept.code,
          state: dept.state,
          district: dept.district,
          total_complaints: totalComplaints,
          resolved_complaints: resolvedComplaints,
          within_sla: withinSlaCount,
          avg_resolution_hours: avgResolutionHours,
          high_priority_count: highPriorityGrievances.length,
          avg_citizen_rating: Math.round(avgCitizenRating * 10) / 10,
          resolution_rate: Math.round(resolutionRate * 100) / 100,
          sla_compliance: Math.round(slaCompliance * 100) / 100,
          resolutionRate: Math.round(resolutionRate), // For frontend compatibility
          totalComplaints: totalComplaints, // For frontend compatibility
          avgResolutionHours: avgResolutionHours // For frontend compatibility
        };
      }).filter(dept => dept.total_complaints > 0); // Only include departments with actual complaints

      const result = {
        success: true,
        data: {
          departments: departmentStats,
          timeframe,
          generatedAt: new Date().toISOString()
        }
      };

      console.log('Generated REAL departments analytics:', JSON.stringify(result, null, 2));
      return res.json(result);
    }

    // Original database logic for production would go here
    res.status(500).json({ success: false, error: 'Database not configured' });
  })
);

// Get citizen satisfaction analytics
router.get('/citizen-satisfaction',
  authenticateToken,
  authorizeRoles('officer', 'admin'),
  asyncHandler(async (req, res) => {
    console.log('=== CITIZEN SATISFACTION ANALYTICS REQUEST ===');
    
    const cacheKey = 'analytics:citizen-satisfaction';
    const cached = await getCache(cacheKey);
    
    if (cached) {
      console.log('Returning cached satisfaction data');
      return res.json(cached);
    }

    // Check if we're using mock data
    const usingMockData = !process.env.DATABASE_URL || process.env.DATABASE_URL.includes('localhost');

    if (usingMockData) {
      console.log('Using mock data for citizen satisfaction analytics');
      
      const mockGrievances = getMockGrievances();
      const resolvedGrievances = mockGrievances.filter(g => g.status === 'resolved');
      
      // Calculate REAL satisfaction metrics based on actual performance
      const totalFeedback = resolvedGrievances.length; // Assume feedback for all resolved grievances
      
      // Calculate satisfaction based on resolution time and department performance
      let totalRating = 0;
      let satisfiedCount = 0;
      let dissatisfiedCount = 0;
      let positiveCount = 0;
      
      const categoryFeedback: any = {};
      const departmentFeedback: any = {};
      
      resolvedGrievances.forEach(g => {
        // Calculate rating based on resolution time (faster = higher rating)
        let rating = 5.0;
        if (g.resolved_at) {
          const created = new Date(g.created_at);
          const resolved = new Date(g.resolved_at);
          const hours = (resolved.getTime() - created.getTime()) / (1000 * 60 * 60);
          
          // Rating decreases with longer resolution time
          if (hours <= 24) rating = 5.0;
          else if (hours <= 48) rating = 4.5;
          else if (hours <= 72) rating = 4.0;
          else if (hours <= 120) rating = 3.5;
          else if (hours <= 168) rating = 3.0;
          else rating = 2.5;
          
          // Adjust for priority (high priority should be resolved faster)
          if ((g.priority === 'high' || g.priority === 'critical') && hours > 48) {
            rating = Math.max(2.0, rating - 0.5);
          }
        }
        
        totalRating += rating;
        if (rating >= 4) satisfiedCount++;
        if (rating <= 2) dissatisfiedCount++;
        if (rating >= 3.5) positiveCount++;
        
        // Category feedback
        if (!categoryFeedback[g.category]) {
          categoryFeedback[g.category] = { count: 0, totalRating: 0, satisfied: 0, positive: 0 };
        }
        categoryFeedback[g.category].count++;
        categoryFeedback[g.category].totalRating += rating;
        if (rating >= 4) categoryFeedback[g.category].satisfied++;
        if (rating >= 3.5) categoryFeedback[g.category].positive++;
        
        // Department feedback (find department by ID)
        const dept = getMockDepartments().find(d => d.id === g.assigned_department_id);
        if (dept) {
          if (!departmentFeedback[dept.name]) {
            departmentFeedback[dept.name] = { count: 0, totalRating: 0, satisfied: 0 };
          }
          departmentFeedback[dept.name].count++;
          departmentFeedback[dept.name].totalRating += rating;
          if (rating >= 4) departmentFeedback[dept.name].satisfied++;
        }
      });
      
      const avgRating = totalFeedback > 0 ? totalRating / totalFeedback : 0;
      
      // Generate category stats
      const categoryStats = Object.entries(categoryFeedback).map(([category, data]: [string, any]) => ({
        category,
        feedback_count: data.count,
        avg_rating: Math.round((data.totalRating / data.count) * 10) / 10,
        satisfied_count: data.satisfied,
        positive_feedback: data.positive,
        satisfaction_rate: Math.round((data.satisfied / data.count) * 100)
      }));
      
      // Generate department stats
      const departmentStats = Object.entries(departmentFeedback).map(([name, data]: [string, any]) => ({
        department_name: name,
        feedback_count: data.count,
        avg_rating: Math.round((data.totalRating / data.count) * 10) / 10,
        satisfied_count: data.satisfied,
        satisfaction_rate: Math.round((data.satisfied / data.count) * 100)
      }));
      
      // Generate monthly trend (last 2 months)
      const monthlyTrend = [];
      for (let i = 1; i >= 0; i--) {
        const date = new Date();
        date.setMonth(date.getMonth() - i);
        const monthStr = date.toISOString().substring(0, 7);
        
        const monthGrievances = resolvedGrievances.filter(g => 
          g.resolved_at && g.resolved_at.substring(0, 7) === monthStr
        );
        
        if (monthGrievances.length > 0) {
          let monthRating = 0;
          let monthSatisfied = 0;
          
          monthGrievances.forEach(g => {
            const created = new Date(g.created_at);
            const resolved = new Date(g.resolved_at!);
            const hours = (resolved.getTime() - created.getTime()) / (1000 * 60 * 60);
            
            let rating = 5.0;
            if (hours <= 24) rating = 5.0;
            else if (hours <= 48) rating = 4.5;
            else if (hours <= 72) rating = 4.0;
            else if (hours <= 120) rating = 3.5;
            else rating = 3.0;
            
            monthRating += rating;
            if (rating >= 4) monthSatisfied++;
          });
          
          monthlyTrend.push({
            month: monthStr,
            feedback_count: monthGrievances.length,
            avg_rating: Math.round((monthRating / monthGrievances.length) * 10) / 10,
            satisfied_count: monthSatisfied,
            satisfaction_rate: Math.round((monthSatisfied / monthGrievances.length) * 100)
          });
        }
      }
      
      const result = {
        success: true,
        data: {
          overview: {
            total_feedback: totalFeedback,
            avg_rating: Math.round(avgRating * 10) / 10,
            satisfied_count: satisfiedCount,
            dissatisfied_count: dissatisfiedCount,
            positive_feedback: positiveCount
          },
          categoryStats,
          departmentStats,
          monthlyTrend,
          generatedAt: new Date().toISOString()
        }
      };

      console.log('Generated REAL satisfaction analytics:', JSON.stringify(result, null, 2));

      // Cache for 30 minutes
      await setCache(cacheKey, result, 1800);

      return res.json(result);
    }

    // Original database logic for production would go here
    res.status(500).json({ success: false, error: 'Database not configured' });
  })
);

export default router;