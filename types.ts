export enum Role {
  ADMIN = 'admin',
  TEACHER = 'teacher'
}

export interface User {
  id: string;
  username: string;
  password?: string;
  role: Role;
  teacherId?: string; // Links user account to a teacher profile
}

export type CivilServantEvaluationLevel = 'Hoàn thành xuất sắc nhiệm vụ' | 'Hoàn thành tốt nhiệm vụ' | 'Hoàn thành nhiệm vụ' | 'Không hoàn thành nhiệm vụ' | '';
export type StandardEvaluationLevel = 'Tốt' | 'Khá' | 'Đạt' | 'Chưa đạt' | '';

export interface CivilServantEvaluationRecord {
  year: number;
  level: CivilServantEvaluationLevel;
}

export interface StandardEvaluationRecord {
  year: number;
  level: StandardEvaluationLevel;
}

export interface AchievementRecord {
    year: number;
    description: string;
}

export interface Teacher {
  id: string;
  fullName: string;
  email: string;
  avatar?: string; // To store base64 image data
  gender: 'Nam' | 'Nữ' | 'Khác';
  dateOfBirth: string; // YYYY-MM-DD format
  permanentAddress: string;
  personalId: string;
  phoneNumber: string;
  academicAchievements: AchievementRecord[];
  extracurricularAchievements: AchievementRecord[];
  civilServantEvaluations: CivilServantEvaluationRecord[];
  standardEvaluations: StandardEvaluationRecord[];
  userId?: string; // Link back to the user account
}