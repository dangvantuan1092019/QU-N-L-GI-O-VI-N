import React, { useState, useEffect, useRef } from 'react';
import { Teacher, CivilServantEvaluationLevel, StandardEvaluationLevel, CivilServantEvaluationRecord, StandardEvaluationRecord, AchievementRecord } from '../types';
import { TrashIcon } from './Icons';

interface TeacherFormModalProps {
  teacher: Teacher | null;
  onClose: () => void;
  onSave: (teacher: Teacher) => void;
  isProfileUpdate?: boolean;
}

const InputField: React.FC<{label: string, id: keyof Omit<Teacher, 'gender' | 'civilServantEvaluations' | 'standardEvaluations' | 'academicAchievements' | 'extracurricularAchievements'>, value: string, onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void, type?: string, required?: boolean}> = 
    ({ label, id, value, onChange, type = 'text', required = true }) => (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-700">{label}</label>
      <input
        type={type}
        id={id}
        name={id}
        value={value}
        onChange={onChange}
        required={required}
        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-sky-500 focus:border-sky-500 sm:text-sm"
      />
    </div>
);


const TeacherFormModal: React.FC<TeacherFormModalProps> = ({ teacher, onClose, onSave, isProfileUpdate = false }) => {
  const [formData, setFormData] = useState<Omit<Teacher, 'id' | 'userId'>>({
    fullName: '',
    email: '',
    avatar: '',
    gender: 'Nam',
    dateOfBirth: '',
    permanentAddress: '',
    personalId: '',
    phoneNumber: '',
    academicAchievements: [],
    extracurricularAchievements: [],
    civilServantEvaluations: [],
    standardEvaluations: [],
  });
  
  const [newCsEval, setNewCsEval] = useState<{year: string, level: CivilServantEvaluationLevel}>({ year: String(new Date().getFullYear()), level: '' });
  const [newStdEval, setNewStdEval] = useState<{year: string, level: StandardEvaluationLevel}>({ year: String(new Date().getFullYear()), level: '' });
  const [newAcadAch, setNewAcadAch] = useState<{year: string, description: string}>({ year: String(new Date().getFullYear()), description: '' });
  const [newExtraAch, setNewExtraAch] = useState<{year: string, description: string}>({ year: String(new Date().getFullYear()), description: '' });


  const avatarInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (teacher) {
      setFormData({
        fullName: teacher.fullName,
        email: teacher.email || '',
        avatar: teacher.avatar || '',
        gender: teacher.gender,
        dateOfBirth: teacher.dateOfBirth,
        permanentAddress: teacher.permanentAddress,
        personalId: teacher.personalId,
        phoneNumber: teacher.phoneNumber,
        academicAchievements: teacher.academicAchievements || [],
        extracurricularAchievements: teacher.extracurricularAchievements || [],
        civilServantEvaluations: teacher.civilServantEvaluations || [],
        standardEvaluations: teacher.standardEvaluations || [],
      });
    }
  }, [teacher]);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) { // 2MB limit
        alert('Kích thước ảnh không được vượt quá 2MB.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, avatar: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const saveData = {
        ...formData,
        id: teacher?.id || '',
        userId: teacher?.userId
    };
    onSave(saveData as Teacher);
  };
  
  const handleAddEval = (type: 'cs' | 'std') => {
      if (type === 'cs') {
          if (!newCsEval.year || !newCsEval.level) {
              alert('Vui lòng nhập đầy đủ năm và mức đánh giá.');
              return;
          }
          const newRecord: CivilServantEvaluationRecord = { year: parseInt(newCsEval.year, 10), level: newCsEval.level };
          setFormData(prev => ({
              ...prev,
              civilServantEvaluations: [...prev.civilServantEvaluations, newRecord].sort((a,b) => b.year - a.year)
          }));
          setNewCsEval({ year: String(new Date().getFullYear()), level: '' });
      } else {
           if (!newStdEval.year || !newStdEval.level) {
              alert('Vui lòng nhập đầy đủ năm và mức đánh giá.');
              return;
          }
          const newRecord: StandardEvaluationRecord = { year: parseInt(newStdEval.year, 10), level: newStdEval.level };
          setFormData(prev => ({
              ...prev,
              standardEvaluations: [...prev.standardEvaluations, newRecord].sort((a,b) => b.year - a.year)
          }));
          setNewStdEval({ year: String(new Date().getFullYear()), level: '' });
      }
  };
  
  const handleRemoveEval = (type: 'cs' | 'std', index: number) => {
      if(type === 'cs') {
          setFormData(prev => ({
              ...prev,
              civilServantEvaluations: prev.civilServantEvaluations.filter((_, i) => i !== index)
          }));
      } else {
          setFormData(prev => ({
              ...prev,
              standardEvaluations: prev.standardEvaluations.filter((_, i) => i !== index)
          }));
      }
  }

  const handleAddAchievement = (type: 'acad' | 'extra') => {
      if (type === 'acad') {
          if (!newAcadAch.year || !newAcadAch.description) {
              alert('Vui lòng nhập đầy đủ năm và nội dung thành tích.');
              return;
          }
          const newRecord: AchievementRecord = { year: parseInt(newAcadAch.year, 10), description: newAcadAch.description };
          setFormData(prev => ({
              ...prev,
              academicAchievements: [...prev.academicAchievements, newRecord].sort((a,b) => b.year - a.year)
          }));
          setNewAcadAch({ year: String(new Date().getFullYear()), description: '' });
      } else {
           if (!newExtraAch.year || !newExtraAch.description) {
              alert('Vui lòng nhập đầy đủ năm và nội dung thành tích.');
              return;
          }
          const newRecord: AchievementRecord = { year: parseInt(newExtraAch.year, 10), description: newExtraAch.description };
          setFormData(prev => ({
              ...prev,
              extracurricularAchievements: [...prev.extracurricularAchievements, newRecord].sort((a,b) => b.year - a.year)
          }));
          setNewExtraAch({ year: String(new Date().getFullYear()), description: '' });
      }
  };
  
  const handleRemoveAchievement = (type: 'acad' | 'extra', index: number) => {
      if(type === 'acad') {
          setFormData(prev => ({
              ...prev,
              academicAchievements: prev.academicAchievements.filter((_, i) => i !== index)
          }));
      } else {
          setFormData(prev => ({
              ...prev,
              extracurricularAchievements: prev.extracurricularAchievements.filter((_, i) => i !== index)
          }));
      }
  }


  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
        <form onSubmit={handleSubmit}>
            <div className="p-6">
                <h2 className="text-2xl font-bold text-sky-800 mb-6 text-center">{teacher ? 'Chỉnh sửa thông tin' : 'Thêm giáo viên mới'}</h2>
                
                <div className="flex flex-col items-center gap-2 mb-6">
                    <img 
                        src={formData.avatar || `https://ui-avatars.com/api/?name=${formData.fullName.replace(/\s/g, "+") || 'GV'}&background=0D8ABC&color=fff&size=96`} 
                        alt="Avatar Preview" 
                        className="h-24 w-24 rounded-full object-cover border-2 border-sky-200"
                    />
                    <div>
                        <input
                            type="file"
                            id="avatar"
                            name="avatar"
                            accept="image/png, image/jpeg, image/webp"
                            onChange={handleAvatarChange}
                            className="sr-only"
                            ref={avatarInputRef}
                        />
                        <button
                            type="button"
                            onClick={() => avatarInputRef.current?.click()}
                            className="px-3 py-1 bg-gray-200 text-gray-800 text-sm rounded-md hover:bg-gray-300 transition-colors"
                        >
                            Tải ảnh lên
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                        <InputField label="Họ và tên" id="fullName" value={formData.fullName} onChange={handleChange} />
                    </div>
                    <div>
                        <label htmlFor="gender" className="block text-sm font-medium text-gray-700">Giới tính</label>
                        <select id="gender" name="gender" value={formData.gender} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-sky-500 focus:border-sky-500 sm:text-sm">
                            <option>Nam</option>
                            <option>Nữ</option>
                            <option>Khác</option>
                        </select>
                    </div>
                    <InputField label="Ngày sinh" id="dateOfBirth" value={formData.dateOfBirth} onChange={handleChange} type="date" />
                    <InputField label="Email" id="email" value={formData.email} onChange={handleChange} type="email" required={false} />
                    <InputField label="Số điện thoại" id="phoneNumber" value={formData.phoneNumber} onChange={handleChange} />
                    <div className="md:col-span-2">
                      <InputField label="Mã số định danh" id="personalId" value={formData.personalId} onChange={handleChange} />
                    </div>
                    <div className="md:col-span-2">
                        <InputField label="Nơi thường trú" id="permanentAddress" value={formData.permanentAddress} onChange={handleChange} />
                    </div>
                    
                    {/* Academic Achievements Section */}
                    <div className="md:col-span-2 p-4 border border-gray-200 rounded-lg">
                        <h3 className="text-lg font-medium text-gray-800 mb-3">Lịch sử thành tích thi đua</h3>
                        <div className="space-y-2 mb-3 max-h-32 overflow-y-auto">
                            {formData.academicAchievements.map((ach, index) => (
                                <div key={index} className="flex items-center justify-between bg-gray-50 p-2 rounded">
                                    <p className="text-sm"><strong>Năm {ach.year}:</strong> {ach.description}</p>
                                    <button type="button" onClick={() => handleRemoveAchievement('acad', index)} className="text-red-500 hover:text-red-700">
                                        <TrashIcon />
                                    </button>
                                </div>
                            ))}
                        </div>
                        <div className="flex items-end gap-2">
                            <div className="flex-grow">
                                <label className="text-sm font-medium text-gray-700">Năm</label>
                                <input type="number" value={newAcadAch.year} onChange={e => setNewAcadAch(p => ({...p, year: e.target.value}))} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-sky-500 focus:border-sky-500 sm:text-sm"/>
                            </div>
                            <div className="flex-grow-[2]">
                                <label className="text-sm font-medium text-gray-700">Nội dung</label>
                                <input type="text" value={newAcadAch.description} onChange={e => setNewAcadAch(p => ({...p, description: e.target.value}))} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-sky-500 focus:border-sky-500 sm:text-sm"/>
                            </div>
                            <button type="button" onClick={() => handleAddAchievement('acad')} className="px-4 py-2 bg-sky-500 text-white rounded-md hover:bg-sky-600 h-10">Thêm</button>
                        </div>
                    </div>

                    {/* Extracurricular Achievements Section */}
                    <div className="md:col-span-2 p-4 border border-gray-200 rounded-lg">
                        <h3 className="text-lg font-medium text-gray-800 mb-3">Lịch sử thành tích phong trào</h3>
                        <div className="space-y-2 mb-3 max-h-32 overflow-y-auto">
                            {formData.extracurricularAchievements.map((ach, index) => (
                                <div key={index} className="flex items-center justify-between bg-gray-50 p-2 rounded">
                                    <p className="text-sm"><strong>Năm {ach.year}:</strong> {ach.description}</p>
                                    <button type="button" onClick={() => handleRemoveAchievement('extra', index)} className="text-red-500 hover:text-red-700">
                                        <TrashIcon />
                                    </button>
                                </div>
                            ))}
                        </div>
                        <div className="flex items-end gap-2">
                            <div className="flex-grow">
                                <label className="text-sm font-medium text-gray-700">Năm</label>
                                <input type="number" value={newExtraAch.year} onChange={e => setNewExtraAch(p => ({...p, year: e.target.value}))} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-sky-500 focus:border-sky-500 sm:text-sm"/>
                            </div>
                            <div className="flex-grow-[2]">
                                <label className="text-sm font-medium text-gray-700">Nội dung</label>
                                <input type="text" value={newExtraAch.description} onChange={e => setNewExtraAch(p => ({...p, description: e.target.value}))} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-sky-500 focus:border-sky-500 sm:text-sm"/>
                            </div>
                            <button type="button" onClick={() => handleAddAchievement('extra')} className="px-4 py-2 bg-sky-500 text-white rounded-md hover:bg-sky-600 h-10">Thêm</button>
                        </div>
                    </div>

                    {/* Civil Servant Evaluation Section */}
                    <div className="md:col-span-2 p-4 border border-gray-200 rounded-lg">
                        <h3 className="text-lg font-medium text-gray-800 mb-3">Lịch sử đánh giá viên chức</h3>
                        <div className="space-y-2 mb-3 max-h-32 overflow-y-auto">
                            {formData.civilServantEvaluations.map((ev, index) => (
                                <div key={index} className="flex items-center justify-between bg-gray-50 p-2 rounded">
                                    <p className="text-sm"><strong>Năm {ev.year}:</strong> {ev.level}</p>
                                    <button type="button" onClick={() => handleRemoveEval('cs', index)} className="text-red-500 hover:text-red-700">
                                        <TrashIcon />
                                    </button>
                                </div>
                            ))}
                        </div>
                        <div className="flex items-end gap-2">
                            <div className="flex-grow">
                                <label className="text-sm font-medium text-gray-700">Năm</label>
                                <input type="number" value={newCsEval.year} onChange={e => setNewCsEval(p => ({...p, year: e.target.value}))} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-sky-500 focus:border-sky-500 sm:text-sm"/>
                            </div>
                            <div className="flex-grow-[2]">
                                <label className="text-sm font-medium text-gray-700">Mức đánh giá</label>
                                <select value={newCsEval.level} onChange={e => setNewCsEval(p => ({...p, level: e.target.value as CivilServantEvaluationLevel}))} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-sky-500 focus:border-sky-500 sm:text-sm">
                                    <option value="">-- Chọn mức --</option>
                                    <option>Hoàn thành xuất sắc nhiệm vụ</option>
                                    <option>Hoàn thành tốt nhiệm vụ</option>
                                    <option>Hoàn thành nhiệm vụ</option>
                                    <option>Không hoàn thành nhiệm vụ</option>
                                </select>
                            </div>
                            <button type="button" onClick={() => handleAddEval('cs')} className="px-4 py-2 bg-sky-500 text-white rounded-md hover:bg-sky-600 h-10">Thêm</button>
                        </div>
                    </div>
                    
                    {/* Standard Evaluation Section */}
                    <div className="md:col-span-2 p-4 border border-gray-200 rounded-lg">
                        <h3 className="text-lg font-medium text-gray-800 mb-3">Lịch sử đánh giá chuẩn</h3>
                        <div className="space-y-2 mb-3 max-h-32 overflow-y-auto">
                            {formData.standardEvaluations.map((ev, index) => (
                                <div key={index} className="flex items-center justify-between bg-gray-50 p-2 rounded">
                                    <p className="text-sm"><strong>Năm {ev.year}:</strong> {ev.level}</p>
                                    <button type="button" onClick={() => handleRemoveEval('std', index)} className="text-red-500 hover:text-red-700">
                                        <TrashIcon />
                                    </button>
                                </div>
                            ))}
                        </div>
                         <div className="flex items-end gap-2">
                            <div className="flex-grow">
                                <label className="text-sm font-medium text-gray-700">Năm</label>
                                <input type="number" value={newStdEval.year} onChange={e => setNewStdEval(p => ({...p, year: e.target.value}))} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-sky-500 focus:border-sky-500 sm:text-sm"/>
                            </div>
                            <div className="flex-grow-[2]">
                                <label className="text-sm font-medium text-gray-700">Mức đánh giá</label>
                                <select value={newStdEval.level} onChange={e => setNewStdEval(p => ({...p, level: e.target.value as StandardEvaluationLevel}))} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-sky-500 focus:border-sky-500 sm:text-sm">
                                    <option value="">-- Chọn mức --</option>
                                    <option>Tốt</option>
                                    <option>Khá</option>
                                    <option>Đạt</option>
                                    <option>Chưa đạt</option>
                                </select>
                            </div>
                            <button type="button" onClick={() => handleAddEval('std')} className="px-4 py-2 bg-sky-500 text-white rounded-md hover:bg-sky-600 h-10">Thêm</button>
                        </div>
                    </div>
                </div>
            </div>
            <div className="bg-gray-50 px-6 py-3 flex justify-end space-x-3">
                <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300">Hủy</button>
                <button type="submit" className="px-4 py-2 bg-sky-600 text-white rounded-lg hover:bg-sky-700">Lưu</button>
            </div>
        </form>
      </div>
    </div>
  );
};

export default TeacherFormModal;