
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Teacher, User, Role, CivilServantEvaluationRecord, StandardEvaluationRecord, AchievementRecord } from '../types';
import { storageService } from '../services/storageService';
import TeacherCard from './TeacherCard';
import TeacherFormModal from './TeacherFormModal';
import NotificationModal, { NotificationModalProps } from './NotificationModal';
import { PlusIcon, ArrowUpOnSquareIcon } from './Icons';

const AdminDashboard: React.FC = () => {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [filter, setFilter] = useState('');
  const [sortBy, setSortBy] = useState('fullName_asc'); // 'fullName_asc', 'fullName_desc', 'dateOfBirth_asc', 'dateOfBirth_desc'
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null);
  const [selectedTeachers, setSelectedTeachers] = useState<Set<string>>(new Set());
  const [modalConfig, setModalConfig] = useState<NotificationModalProps | null>(null);


  const fetchTeachers = useCallback(() => {
    const allTeachers = storageService.get<Teacher[]>('teachers', []);
    setTeachers(allTeachers);
  }, []);

  useEffect(() => {
    fetchTeachers();
  }, [fetchTeachers]);

  const handleOpenModal = (teacher: Teacher | null = null) => {
    setEditingTeacher(teacher);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingTeacher(null);
  };
  
  const generateUniqueUsername = (personalId: string, existingUsers: User[]): string => {
    let username = `gv${personalId.slice(-4)}`;
    let suffix = 1;
    const existingUsernames = new Set(existingUsers.map(u => u.username));

    while (existingUsernames.has(username)) {
        username = `gv${personalId.slice(-4)}_${suffix + 1}`;
        suffix++;
    }
    return username;
  }

  const handleSaveTeacher = (teacherData: Teacher) => {
    let allTeachers = storageService.get<Teacher[]>('teachers', []);
    if (editingTeacher) {
      const updatedTeachers = allTeachers.map(t => t.id === teacherData.id ? teacherData : t);
      storageService.set('teachers', updatedTeachers);
    } else {
      const newTeacher = { ...teacherData, id: `teacher-${Date.now()}` };
      const allUsers = storageService.get<User[]>('users', []);
      const newUsername = generateUniqueUsername(newTeacher.personalId, allUsers);
      const newPassword = 'password';
      const newUser: User = {
          id: `user-${Date.now()}`,
          username: newUsername,
          password: newPassword,
          role: Role.TEACHER,
          teacherId: newTeacher.id,
      };
      newTeacher.userId = newUser.id;
      
      storageService.set('teachers', [...allTeachers, newTeacher]);
      storageService.set('users', [...allUsers, newUser]);
      setModalConfig({
        title: 'Tạo giáo viên thành công',
        message: `Đã tạo tài khoản cho giáo viên: ${newTeacher.fullName}.`,
        credentials: { username: newUsername, password: newPassword },
        onClose: () => setModalConfig(null),
      });
    }
    fetchTeachers();
    handleCloseModal();
  };
  
  const handleDeleteTeacher = (teacherId: string) => {
     setModalConfig({
        title: 'Xác nhận xóa giáo viên',
        message: 'Bạn có chắc chắn muốn xóa giáo viên này? Hành động này sẽ xóa cả tài khoản liên kết và không thể hoàn tác.',
        confirmText: 'Xóa',
        cancelText: 'Hủy',
        onConfirm: () => {
            const allTeachers = storageService.get<Teacher[]>('teachers', []);
            const teacherToDelete = allTeachers.find(t => t.id === teacherId);
            const updatedTeachers = allTeachers.filter(t => t.id !== teacherId);
            storageService.set('teachers', updatedTeachers);
            
            if(teacherToDelete?.userId) {
                const allUsers = storageService.get<User[]>('users', []);
                const updatedUsers = allUsers.filter(u => u.id !== teacherToDelete.userId);
                storageService.set('users', updatedUsers);
            }
            setTeachers(updatedTeachers);
            setSelectedTeachers(prev => {
                const next = new Set(prev);
                next.delete(teacherId);
                return next;
            });
            setModalConfig(null);
        },
        onClose: () => setModalConfig(null),
     });
  };

  const handleCreateAccountForTeacher = (teacher: Teacher) => {
    if (teacher.userId) {
        setModalConfig({ title: 'Thông báo', message: 'Giáo viên này đã có tài khoản.', onClose: () => setModalConfig(null) });
        return;
    }

    setModalConfig({
        title: 'Xác nhận tạo tài khoản',
        message: `Bạn có chắc muốn tạo tài khoản cho giáo viên ${teacher.fullName}?`,
        confirmText: 'Tạo',
        cancelText: 'Hủy',
        onConfirm: () => {
            const allUsers = storageService.get<User[]>('users', []);
            const allTeachers = storageService.get<Teacher[]>('teachers', []);
            const newUsername = generateUniqueUsername(teacher.personalId, allUsers);
            const newPassword = 'password';

            const newUser: User = {
                id: `user-${Date.now()}`,
                username: newUsername,
                password: newPassword,
                role: Role.TEACHER,
                teacherId: teacher.id,
            };
            
            const updatedTeacher = { ...teacher, userId: newUser.id };
            const updatedTeachers = allTeachers.map(t => t.id === teacher.id ? updatedTeacher : t);
            
            storageService.set('users', [...allUsers, newUser]);
            storageService.set('teachers', updatedTeachers);
            
            setModalConfig({
                title: 'Tạo tài khoản thành công',
                message: 'Thông tin đăng nhập mới đã được tạo cho giáo viên.',
                credentials: { username: newUsername, password: newPassword },
                onClose: () => {
                    setModalConfig(null);
                    fetchTeachers();
                }
            });
        },
        onClose: () => setModalConfig(null),
    });
  };

  const handleResetPassword = (userId: string) => {
    const allUsers = storageService.get<User[]>('users', []);
    const user = allUsers.find(u => u.id === userId);
    if (!user) return;

    setModalConfig({
        title: 'Xác nhận đặt lại mật khẩu',
        message: `Bạn có chắc muốn đặt lại mật khẩu cho tài khoản ${user.username}?`,
        confirmText: 'Đặt lại',
        cancelText: 'Hủy',
        onConfirm: () => {
            const newPassword = 'password@123';
            const updatedUsers = allUsers.map(u => u.id === userId ? { ...u, password: newPassword } : u);
            storageService.set('users', updatedUsers);
            setModalConfig({
                title: 'Đặt lại mật khẩu thành công',
                message: `Mật khẩu mới đã được tạo cho tài khoản ${user.username}.`,
                credentials: { username: user.username, password: newPassword },
                onClose: () => setModalConfig(null),
            });
        },
        onClose: () => setModalConfig(null),
    });
  };


  const handleToggleSelection = (teacherId: string) => {
    setSelectedTeachers(prev => {
        const next = new Set(prev);
        if (next.has(teacherId)) {
            next.delete(teacherId);
        } else {
            next.add(teacherId);
        }
        return next;
    });
  };

  const getLatestEvaluation = (evaluations: (CivilServantEvaluationRecord | StandardEvaluationRecord)[]) => {
    if (!evaluations || evaluations.length === 0) {
        return { year: '', level: '' };
    }
    const latest = [...evaluations].sort((a, b) => b.year - a.year)[0];
    return { year: String(latest.year), level: latest.level || '' };
  }

  const formatAchievementsForCsv = (achievements: AchievementRecord[]) => {
      if (!achievements || achievements.length === 0) {
          return '';
      }
      return achievements
          .sort((a, b) => b.year - a.year)
          .map(ach => `${ach.year}: ${ach.description}`)
          .join('; ');
  }

  const handleExport = () => {
    if (selectedTeachers.size === 0) {
      setModalConfig({
        title: 'Thông báo',
        message: 'Vui lòng chọn ít nhất một giáo viên để xuất thông tin.',
        onClose: () => setModalConfig(null)
      });
      return;
    }
    const dataToExport = teachers.filter(t => selectedTeachers.has(t.id));
    const csvHeader = "Họ và tên,Email,Giới tính,Ngày sinh,Nơi thường trú,Mã số định danh,Số điện thoại,Năm ĐG Viên chức (gần nhất),Mức ĐG Viên chức (gần nhất),Năm ĐG Chuẩn (gần nhất),Mức ĐG Chuẩn (gần nhất),Thành tích thi đua,Thành tích phong trào\n";
    const csvRows = dataToExport.map(t => {
      const latestCsEval = getLatestEvaluation(t.civilServantEvaluations);
      const latestStdEval = getLatestEvaluation(t.standardEvaluations);
      return [
        `"${t.fullName}"`,
        `"${t.email || ''}"`,
        `"${t.gender}"`,
        `"${t.dateOfBirth}"`,
        `"${t.permanentAddress}"`,
        `"${t.personalId}"`,
        `"${t.phoneNumber}"`,
        `"${latestCsEval.year}"`,
        `"${latestCsEval.level}"`,
        `"${latestStdEval.year}"`,
        `"${latestStdEval.level}"`,
        `"${formatAchievementsForCsv(t.academicAchievements).replace(/"/g, '""')}"`,
        `"${formatAchievementsForCsv(t.extracurricularAchievements).replace(/"/g, '""')}"`
      ].join(',');
    }).join('\n');

    const csvContent = csvHeader + csvRows;
    const blob = new Blob([`\uFEFF${csvContent}`], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', 'danh_sach_giao_vien.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  const processedTeachers = useMemo(() => {
    const [sortKey, sortOrder] = sortBy.split('_');
    
    return teachers
      .filter(teacher =>
        teacher.fullName.toLowerCase().includes(filter.toLowerCase()) ||
        teacher.personalId.toLowerCase().includes(filter.toLowerCase()) ||
        teacher.phoneNumber.includes(filter)
      )
      .sort((a, b) => {
        if (sortKey === 'fullName') {
          return sortOrder === 'asc'
            ? a.fullName.localeCompare(b.fullName)
            : b.fullName.localeCompare(a.fullName);
        }
        if (sortKey === 'dateOfBirth') {
          const dateA = new Date(a.dateOfBirth).getTime();
          const dateB = new Date(b.dateOfBirth).getTime();
          return sortOrder === 'asc' ? dateA - dateB : dateB - dateA;
        }
        return 0;
      });
  }, [teachers, filter, sortBy]);

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-3xl font-bold text-sky-900 mb-4">Bảng điều khiển của Admin</h2>
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="flex-grow w-full sm:w-auto">
                 <input
                    type="text"
                    placeholder="Tìm theo tên, SĐT, mã định danh..."
                    value={filter}
                    onChange={e => setFilter(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
                <select
                    value={sortBy}
                    onChange={e => setSortBy(e.target.value)}
                    className="px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-sky-500 bg-white"
                    aria-label="Sắp xếp giáo viên"
                >
                    <option value="fullName_asc">Tên (A-Z)</option>
                    <option value="fullName_desc">Tên (Z-A)</option>
                    <option value="dateOfBirth_desc">Ngày sinh (mới nhất)</option>
                    <option value="dateOfBirth_asc">Ngày sinh (cũ nhất)</option>
                </select>
                <button
                    onClick={handleExport}
                    className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={selectedTeachers.size === 0}
                    title="Xuất thông tin giáo viên đã chọn"
                >
                    <ArrowUpOnSquareIcon />
                    <span className="hidden sm:inline">Xuất ({selectedTeachers.size})</span>
                </button>
                <button
                    onClick={() => handleOpenModal()}
                    className="flex items-center gap-2 bg-sky-600 hover:bg-sky-700 text-white font-bold py-2 px-4 rounded-lg transition duration-200"
                    title="Thêm giáo viên mới"
                >
                    <PlusIcon />
                    <span className="hidden sm:inline">Thêm mới</span>
                </button>
            </div>
        </div>
      </div>
      
      {processedTeachers.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {processedTeachers.map(teacher => (
            <TeacherCard
              key={teacher.id}
              teacher={teacher}
              onEdit={() => handleOpenModal(teacher)}
              onDelete={() => handleDeleteTeacher(teacher.id)}
              onCreateAccount={() => handleCreateAccountForTeacher(teacher)}
              onResetPassword={() => handleResetPassword(teacher.userId!)}
              isSelected={selectedTeachers.has(teacher.id)}
              onToggleSelection={() => handleToggleSelection(teacher.id)}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-10 bg-white rounded-lg shadow">
            <p className="text-gray-500">Không tìm thấy giáo viên nào khớp với tiêu chí.</p>
        </div>
      )}

      {isModalOpen && (
        <TeacherFormModal
          teacher={editingTeacher}
          onClose={handleCloseModal}
          onSave={handleSaveTeacher}
        />
      )}
      {modalConfig && <NotificationModal {...modalConfig} />}
    </div>
  );
};

export default AdminDashboard;
