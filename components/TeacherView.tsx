import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { User, Teacher, CivilServantEvaluationRecord, StandardEvaluationRecord, AchievementRecord } from '../types';
import { storageService } from '../services/storageService';
import TeacherFormModal from './TeacherFormModal';
import Highlight from './Highlight';

interface TeacherViewProps {
  currentUser: User;
}

const InfoRow: React.FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
    <div className="py-3 sm:grid sm:grid-cols-3 sm:gap-4">
        <dt className="text-sm font-medium text-gray-500">{label}</dt>
        <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{value || 'Chưa cập nhật'}</dd>
    </div>
);

type HistoryRecord = { year: number; description: string };

const HistoryList: React.FC<{ items: HistoryRecord[]; highlight: string }> = ({ items, highlight }) => {
    const filteredItems = useMemo(() => {
        const sortedItems = [...items].sort((a, b) => b.year - a.year);
        if (!highlight.trim()) return sortedItems;
        
        const lowerCaseHighlight = highlight.toLowerCase();
        return sortedItems.filter(
            item =>
            String(item.year).includes(lowerCaseHighlight) ||
            item.description.toLowerCase().includes(lowerCaseHighlight)
        );
    }, [items, highlight]);

    if (!items || items.length === 0) {
        return <span className="text-sm text-gray-900">Chưa cập nhật</span>;
    }
    
    if(filteredItems.length === 0) {
        return <span className="text-sm text-gray-500 italic">Không có kết quả nào khớp.</span>
    }

    return (
        <ul className="list-disc pl-5 space-y-1">
            {filteredItems.map((item, index) => (
                <li key={index} className="text-sm text-gray-900">
                    <span className="font-semibold">
                       <Highlight text={String(item.year)} highlight={highlight} />:
                    </span>{' '}
                    <Highlight text={item.description} highlight={highlight} />
                </li>
            ))}
        </ul>
    );
};


const TeacherView: React.FC<TeacherViewProps> = ({ currentUser }) => {
  const [teacher, setTeacher] = useState<Teacher | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  const fetchTeacherData = useCallback(() => {
    if (!currentUser.teacherId) {
      setIsLoading(false);
      return;
    }
    const allTeachers = storageService.get<Teacher[]>('teachers', []);
    const myProfile = allTeachers.find(t => t.id === currentUser.teacherId);
    setTeacher(myProfile || null);
    setIsLoading(false);
  }, [currentUser.teacherId]);

  useEffect(() => {
    fetchTeacherData();
  }, [fetchTeacherData]);

  const handleOpenModal = () => setIsModalOpen(true);
  const handleCloseModal = () => setIsModalOpen(false);

  const handleSaveProfile = (updatedTeacher: Teacher) => {
    const allTeachers = storageService.get<Teacher[]>('teachers', []);
    const updatedList = allTeachers.map(t => t.id === updatedTeacher.id ? updatedTeacher : t);
    storageService.set('teachers', updatedList);
    setTeacher(updatedTeacher);
    handleCloseModal();
  };

  if (isLoading) {
    return <p>Đang tải thông tin cá nhân...</p>;
  }

  if (!teacher) {
    return <p>Không tìm thấy hồ sơ giáo viên. Vui lòng liên hệ admin.</p>;
  }

  const mapEvaluationsToHistory = (evals: (CivilServantEvaluationRecord | StandardEvaluationRecord)[]) => {
      return evals.map(e => ({ year: e.year, description: e.level }));
  }

  return (
    <div className="bg-white shadow-lg rounded-xl overflow-hidden border border-sky-200">
        <div className="p-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-center gap-6">
                    <img
                        src={teacher.avatar || `https://ui-avatars.com/api/?name=${teacher.fullName.replace(/\s/g, "+")}&background=0D8ABC&color=fff&size=96`}
                        alt={teacher.fullName}
                        className="h-24 w-24 rounded-full object-cover border-4 border-sky-100 flex-shrink-0"
                    />
                    <div>
                        <h3 className="text-2xl font-bold leading-6 text-sky-900">{teacher.fullName}</h3>
                        <p className="mt-1 max-w-2xl text-sm text-gray-500">Hồ sơ cá nhân chi tiết.</p>
                    </div>
                </div>
                <button
                    onClick={handleOpenModal}
                    className="flex-shrink-0 bg-sky-600 hover:bg-sky-700 text-white font-bold py-2 px-4 rounded-lg transition duration-200 self-start sm:self-center"
                >
                    Cập nhật thông tin
                </button>
            </div>

            <div className="my-6">
                <input
                    type="search"
                    placeholder="Tìm kiếm trong hồ sơ (ví dụ: 2023, giỏi, ...)"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-sky-500 transition"
                    aria-label="Tìm kiếm thông tin hồ sơ"
                />
            </div>
            
            <div className="mt-6 border-t border-gray-200">
                <dl className="divide-y divide-gray-200">
                    <InfoRow label="Họ và tên" value={<Highlight text={teacher.fullName} highlight={searchQuery} />} />
                    <InfoRow label="Giới tính" value={<Highlight text={teacher.gender} highlight={searchQuery} />} />
                    <InfoRow label="Ngày sinh" value={<Highlight text={teacher.dateOfBirth} highlight={searchQuery} />} />
                    <InfoRow label="Email" value={<Highlight text={teacher.email} highlight={searchQuery} />} />
                    <InfoRow label="Số điện thoại" value={<Highlight text={teacher.phoneNumber} highlight={searchQuery} />} />
                    <InfoRow label="Nơi thường trú" value={<Highlight text={teacher.permanentAddress} highlight={searchQuery} />} />
                    <InfoRow label="Mã số định danh" value={<Highlight text={teacher.personalId} highlight={searchQuery} />} />
                     <div className="py-3 sm:grid sm:grid-cols-3 sm:gap-4">
                        <dt className="text-sm font-medium text-gray-500">Đánh giá viên chức</dt>
                        <dd className="mt-1 sm:mt-0 sm:col-span-2">
                           <HistoryList items={mapEvaluationsToHistory(teacher.civilServantEvaluations)} highlight={searchQuery} />
                        </dd>
                    </div>
                     <div className="py-3 sm:grid sm:grid-cols-3 sm:gap-4">
                        <dt className="text-sm font-medium text-gray-500">Đánh giá chuẩn</dt>
                        <dd className="mt-1 sm:mt-0 sm:col-span-2">
                           <HistoryList items={mapEvaluationsToHistory(teacher.standardEvaluations)} highlight={searchQuery} />
                        </dd>
                    </div>
                     <div className="py-3 sm:grid sm:grid-cols-3 sm:gap-4">
                        <dt className="text-sm font-medium text-gray-500">Thành tích thi đua</dt>
                        <dd className="mt-1 sm:mt-0 sm:col-span-2">
                           <HistoryList items={teacher.academicAchievements} highlight={searchQuery} />
                        </dd>
                    </div>
                     <div className="py-3 sm:grid sm:grid-cols-3 sm:gap-4">
                        <dt className="text-sm font-medium text-gray-500">Thành tích phong trào</dt>
                        <dd className="mt-1 sm:mt-0 sm:col-span-2">
                            <HistoryList items={teacher.extracurricularAchievements} highlight={searchQuery} />
                        </dd>
                    </div>
                </dl>
            </div>
        </div>
        {isModalOpen && (
            <TeacherFormModal
                teacher={teacher}
                onClose={handleCloseModal}
                onSave={handleSaveProfile}
                isProfileUpdate={true}
            />
        )}
    </div>
  );
};

export default TeacherView;
