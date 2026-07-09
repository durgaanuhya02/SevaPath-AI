import axios from 'axios';
import crypto from 'crypto';
import { query } from '../config/database';
import { logger } from '../utils/logger';

interface AadhaarVerificationRequest {
  aadhaarNumber: string;
  name: string;
  dateOfBirth: string;
  gender: 'M' | 'F' | 'T';
}

interface AadhaarVerificationResponse {
  verified: boolean;
  name?: string;
  dateOfBirth?: string;
  gender?: string;
  address?: string;
  errorCode?: string;
  errorMessage?: string;
}

interface DigiLockerDocument {
  docType: string;
  docId: string;
  issuer: string;
  issuedDate: string;
  validUntil?: string;
  downloadUrl: string;
}

interface UMangIntegration {
  serviceId: string;
  departmentCode: string;
  grievanceData: any;
}

class GovernmentIntegrationService {
  private readonly aadhaarApiUrl: string;
  private readonly digiLockerApiUrl: string;
  private readonly umangApiUrl: string;
  private readonly apiKey: string;
  private readonly secretKey: string;

  constructor() {
    this.aadhaarApiUrl = process.env.AADHAAR_API_URL || 'https://api.uidai.gov.in';
    this.digiLockerApiUrl = process.env.DIGILOCKER_API_URL || 'https://api.digilocker.gov.in';
    this.umangApiUrl = process.env.UMANG_API_URL || 'https://api.umang.gov.in';
    this.apiKey = process.env.GOV_API_KEY || '';
    this.secretKey = process.env.GOV_SECRET_KEY || '';
  }

  // Aadhaar Verification Integration
  async verifyAadhaar(request: AadhaarVerificationRequest): Promise<AadhaarVerificationResponse> {
    try {
      // Hash Aadhaar number for security
      const hashedAadhaar = crypto.createHash('sha256').update(request.aadhaarNumber).digest('hex');
      
      const payload = {
        aadhaar_hash: hashedAadhaar,
        name: request.name,
        dob: request.dateOfBirth,
        gender: request.gender,
        timestamp: new Date().toISOString(),
        txn_id: crypto.randomUUID()
      };

      // Create digital signature
      const signature = this.createDigitalSignature(JSON.stringify(payload));

      const response = await axios.post(`${this.aadhaarApiUrl}/verify`, payload, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'X-Signature': signature,
          'Content-Type': 'application/json'
        },
        timeout: 30000
      });

      // Log verification attempt
      await this.logGovernmentApiCall('aadhaar_verification', payload.txn_id, response.status);

      if (response.data.status === 'success') {
        return {
          verified: true,
          name: response.data.name,
          dateOfBirth: response.data.dob,
          gender: response.data.gender,
          address: response.data.address
        };
      } else {
        return {
          verified: false,
          errorCode: response.data.error_code,
          errorMessage: response.data.error_message
        };
      }
    } catch (error: any) {
      logger.error('Aadhaar verification failed:', error);
      return {
        verified: false,
        errorCode: 'VERIFICATION_FAILED',
        errorMessage: 'Unable to verify Aadhaar. Please try again later.'
      };
    }
  }

  // DigiLocker Integration for Document Verification
  async fetchDigiLockerDocuments(aadhaarNumber: string): Promise<DigiLockerDocument[]> {
    try {
      const hashedAadhaar = crypto.createHash('sha256').update(aadhaarNumber).digest('hex');
      
      const payload = {
        aadhaar_hash: hashedAadhaar,
        doc_types: ['DRIVING_LICENSE', 'PAN_CARD', 'VOTER_ID', 'PASSPORT'],
        timestamp: new Date().toISOString(),
        txn_id: crypto.randomUUID()
      };

      const signature = this.createDigitalSignature(JSON.stringify(payload));

      const response = await axios.post(`${this.digiLockerApiUrl}/documents/fetch`, payload, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'X-Signature': signature,
          'Content-Type': 'application/json'
        },
        timeout: 30000
      });

      await this.logGovernmentApiCall('digilocker_fetch', payload.txn_id, response.status);

      if (response.data.status === 'success') {
        return response.data.documents.map((doc: any) => ({
          docType: doc.doc_type,
          docId: doc.doc_id,
          issuer: doc.issuer,
          issuedDate: doc.issued_date,
          validUntil: doc.valid_until,
          downloadUrl: doc.download_url
        }));
      }

      return [];
    } catch (error: any) {
      logger.error('DigiLocker fetch failed:', error);
      return [];
    }
  }

  // UMANG Platform Integration
  async integrateWithUMANG(integration: UMangIntegration): Promise<boolean> {
    try {
      const payload = {
        service_id: integration.serviceId,
        department_code: integration.departmentCode,
        grievance_data: {
          complaint_number: integration.grievanceData.complaintNumber,
          category: integration.grievanceData.category,
          priority: integration.grievanceData.priority,
          citizen_details: {
            name: integration.grievanceData.citizenName,
            phone: integration.grievanceData.citizenPhone,
            email: integration.grievanceData.citizenEmail
          },
          location: {
            state: integration.grievanceData.state,
            district: integration.grievanceData.district,
            pincode: integration.grievanceData.pincode
          },
          description: integration.grievanceData.description,
          attachments: integration.grievanceData.attachments
        },
        timestamp: new Date().toISOString(),
        txn_id: crypto.randomUUID()
      };

      const signature = this.createDigitalSignature(JSON.stringify(payload));

      const response = await axios.post(`${this.umangApiUrl}/grievance/submit`, payload, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'X-Signature': signature,
          'Content-Type': 'application/json'
        },
        timeout: 30000
      });

      await this.logGovernmentApiCall('umang_integration', payload.txn_id, response.status);

      return response.data.status === 'success';
    } catch (error: any) {
      logger.error('UMANG integration failed:', error);
      return false;
    }
  }

  // e-District Integration
  async submitToEDistrict(grievanceId: string, districtCode: string): Promise<boolean> {
    try {
      const grievanceResult = await query(`
        SELECT g.*, u.full_name, u.email, u.phone, u.aadhaar_hash
        FROM grievances g
        JOIN users u ON g.citizen_id = u.id
        WHERE g.id = $1
      `, [grievanceId]);

      if (grievanceResult.rows.length === 0) {
        throw new Error('Grievance not found');
      }

      const grievance = grievanceResult.rows[0];

      const payload = {
        district_code: districtCode,
        service_type: 'GRIEVANCE_REDRESSAL',
        application_data: {
          complaint_number: grievance.complaint_number,
          applicant_name: grievance.full_name,
          applicant_phone: grievance.phone,
          applicant_email: grievance.email,
          aadhaar_hash: grievance.aadhaar_hash,
          grievance_category: grievance.category,
          grievance_description: grievance.description,
          location: {
            state: grievance.state,
            district: grievance.district,
            city: grievance.city,
            pincode: grievance.pincode
          },
          priority: grievance.priority,
          submitted_date: grievance.created_at
        },
        timestamp: new Date().toISOString(),
        txn_id: crypto.randomUUID()
      };

      const signature = this.createDigitalSignature(JSON.stringify(payload));

      const response = await axios.post(`${process.env.EDISTRICT_API_URL}/application/submit`, payload, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'X-Signature': signature,
          'Content-Type': 'application/json'
        },
        timeout: 30000
      });

      await this.logGovernmentApiCall('edistrict_submission', payload.txn_id, response.status);

      if (response.data.status === 'success') {
        // Update grievance with e-District reference
        await query(`
          UPDATE grievances 
          SET edistrict_ref = $1, updated_at = CURRENT_TIMESTAMP
          WHERE id = $2
        `, [response.data.application_id, grievanceId]);

        return true;
      }

      return false;
    } catch (error: any) {
      logger.error('e-District submission failed:', error);
      return false;
    }
  }

  // CPGRAMS Integration
  async integrateCPGRAMS(grievanceId: string): Promise<boolean> {
    try {
      const grievanceResult = await query(`
        SELECT g.*, u.full_name, u.email, u.phone, d.name as department_name
        FROM grievances g
        JOIN users u ON g.citizen_id = u.id
        LEFT JOIN departments d ON g.assigned_department_id = d.id
        WHERE g.id = $1
      `, [grievanceId]);

      if (grievanceResult.rows.length === 0) {
        throw new Error('Grievance not found');
      }

      const grievance = grievanceResult.rows[0];

      const payload = {
        grievance_details: {
          complaint_number: grievance.complaint_number,
          subject: grievance.title,
          description: grievance.description,
          category: this.mapCategoryToCPGRAMS(grievance.category),
          priority: grievance.priority,
          ministry_department: grievance.department_name || 'Ministry of Electronics and Information Technology'
        },
        complainant_details: {
          name: grievance.full_name,
          email: grievance.email,
          mobile: grievance.phone,
          address: {
            state: grievance.state,
            district: grievance.district,
            city: grievance.city,
            pincode: grievance.pincode
          }
        },
        submission_details: {
          submitted_date: grievance.created_at,
          source: 'SEVAPATH_PORTAL',
          language: grievance.language || 'en'
        },
        timestamp: new Date().toISOString(),
        txn_id: crypto.randomUUID()
      };

      const signature = this.createDigitalSignature(JSON.stringify(payload));

      const response = await axios.post(`${process.env.CPGRAMS_API_URL}/grievance/register`, payload, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'X-Signature': signature,
          'Content-Type': 'application/json'
        },
        timeout: 30000
      });

      await this.logGovernmentApiCall('cpgrams_integration', payload.txn_id, response.status);

      if (response.data.status === 'success') {
        // Update grievance with CPGRAMS reference
        await query(`
          UPDATE grievances 
          SET cpgrams_ref = $1, updated_at = CURRENT_TIMESTAMP
          WHERE id = $2
        `, [response.data.registration_id, grievanceId]);

        return true;
      }

      return false;
    } catch (error: any) {
      logger.error('CPGRAMS integration failed:', error);
      return false;
    }
  }

  // Digital Signature Creation
  private createDigitalSignature(data: string): string {
    return crypto
      .createHmac('sha256', this.secretKey)
      .update(data)
      .digest('hex');
  }

  // Map internal categories to CPGRAMS categories
  private mapCategoryToCPGRAMS(category: string): string {
    const mapping: { [key: string]: string } = {
      'roads_transport': 'TRANSPORT',
      'water_supply': 'WATER_SUPPLY',
      'electricity': 'POWER_ENERGY',
      'sanitation_waste': 'URBAN_DEVELOPMENT',
      'public_health': 'HEALTH_FAMILY_WELFARE',
      'municipal_services': 'URBAN_DEVELOPMENT'
    };

    return mapping[category] || 'OTHERS';
  }

  // Log API calls for audit
  private async logGovernmentApiCall(apiType: string, transactionId: string, statusCode: number): Promise<void> {
    try {
      await query(`
        INSERT INTO government_api_logs (api_type, transaction_id, status_code, created_at)
        VALUES ($1, $2, $3, CURRENT_TIMESTAMP)
      `, [apiType, transactionId, statusCode]);
    } catch (error) {
      logger.error('Failed to log government API call:', error);
    }
  }

  // Verify Government Officer Credentials
  async verifyOfficerCredentials(employeeId: string, department: string): Promise<boolean> {
    try {
      const payload = {
        employee_id: employeeId,
        department_code: department,
        verification_type: 'EMPLOYMENT_STATUS',
        timestamp: new Date().toISOString(),
        txn_id: crypto.randomUUID()
      };

      const signature = this.createDigitalSignature(JSON.stringify(payload));

      const response = await axios.post(`${process.env.GOV_EMPLOYEE_API_URL}/verify`, payload, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'X-Signature': signature,
          'Content-Type': 'application/json'
        },
        timeout: 30000
      });

      await this.logGovernmentApiCall('officer_verification', payload.txn_id, response.status);

      return response.data.status === 'verified' && response.data.employment_status === 'active';
    } catch (error: any) {
      logger.error('Officer verification failed:', error);
      return false;
    }
  }

  // Fetch Department Hierarchy
  async fetchDepartmentHierarchy(stateCode: string): Promise<any[]> {
    try {
      const payload = {
        state_code: stateCode,
        hierarchy_level: 'ALL',
        timestamp: new Date().toISOString(),
        txn_id: crypto.randomUUID()
      };

      const signature = this.createDigitalSignature(JSON.stringify(payload));

      const response = await axios.post(`${process.env.GOV_DEPT_API_URL}/hierarchy`, payload, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'X-Signature': signature,
          'Content-Type': 'application/json'
        },
        timeout: 30000
      });

      await this.logGovernmentApiCall('department_hierarchy', payload.txn_id, response.status);

      return response.data.departments || [];
    } catch (error: any) {
      logger.error('Department hierarchy fetch failed:', error);
      return [];
    }
  }
}

export const governmentIntegrationService = new GovernmentIntegrationService();