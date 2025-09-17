import { User, Teacher, Role } from '../types';
import { storageService } from './storageService';

const USERS_KEY = 'users';
const TEACHERS_KEY = 'teachers';

export const initMockData = () => {
  if (!storageService.get(USERS_KEY, null)) {
    const mockUsers: User[] = [
      { id: 'user-1', username: 'admin_vongdong', password: 'admin@123', role: Role.ADMIN },
      { id: 'user-2', username: 'gv001', password: 'password', role: Role.TEACHER, teacherId: 'teacher-1' },
      { id: 'user-3', username: 'gv002', password: 'password', role: Role.TEACHER, teacherId: 'teacher-2' },
    ];
    storageService.set(USERS_KEY, mockUsers);
  }

  if (!storageService.get(TEACHERS_KEY, null)) {
    const mockTeachers: Teacher[] = [
      {
        id: 'teacher-1',
        fullName: 'Nguyễn Văn A',
        email: 'nguyenvana@example.com',
        avatar: '',
        gender: 'Nam',
        dateOfBirth: '1985-05-15',
        permanentAddress: '123 Đường ABC, Quận 1, TP. HCM',
        personalId: '012345678901',
        phoneNumber: '0901234567',
        academicAchievements: [{ year: 2022, description: 'Giáo viên dạy giỏi cấp thành phố' }],
        extracurricularAchievements: [{ year: 2023, description: 'Hướng dẫn đội tuyển học sinh giỏi đạt giải Nhất' }],
        civilServantEvaluations: [
            { year: 2023, level: 'Hoàn thành xuất sắc nhiệm vụ' },
            { year: 2022, level: 'Hoàn thành tốt nhiệm vụ' }
        ],
        standardEvaluations: [
            { year: 2023, level: 'Tốt' },
            { year: 2022, level: 'Khá' }
        ],
        userId: 'user-2',
      },
      {
        id: 'teacher-2',
        fullName: 'Trần Thị B',
        email: 'tranthib@example.com',
        avatar: '',
        gender: 'Nữ',
        dateOfBirth: '1990-10-20',
        permanentAddress: '456 Đường XYZ, Quận 2, TP. HCM',
        personalId: '098765432109',
        phoneNumber: '0987654321',
        academicAchievements: [{ year: 2021, description: 'Sáng kiến kinh nghiệm cấp Quận' }],
        extracurricularAchievements: [{ year: 2022, description: 'Tổ chức thành công hội trại 26/3' }],
        civilServantEvaluations: [
            { year: 2023, level: 'Hoàn thành tốt nhiệm vụ' }
        ],
        standardEvaluations: [
            { year: 2023, level: 'Khá' }
        ],
        userId: 'user-3',
      },
    ];
    storageService.set(TEACHERS_KEY, mockTeachers);
  }
};