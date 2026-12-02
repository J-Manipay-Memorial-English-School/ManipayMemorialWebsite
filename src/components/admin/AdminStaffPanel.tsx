import React, { useRef, useState } from 'react';
import {
  Briefcase,
  Edit2,
  GraduationCap,
  Trash2,
  Upload,
  UserPlus,
  X,
} from 'lucide-react';
import { useSchoolData } from '../../context/SchoolDataContext';
import { usePointerSortable } from '../../hooks/usePointerSortable';
import {
  NonAcademicStaffMember,
  StaffMember,
  StaffSectionCategory,
} from '../../types/school';
import { cleanBilingual, hasAnyText, pickText } from '../../utils/schoolHelpers';
import { ProfileAvatar } from '../ProfileAvatar';
import { DefaultAvatarPicker } from './DefaultAvatarPicker';
import { DragHandle, OrderArrowButtons, SortableDragOverlay } from './SortableControls';

const SECTION_OPTIONS: StaffSectionCategory[] = ['Primary', 'Secondary'];
type StaffAdminTab = 'academic' | 'nonAcademic';

export const AdminStaffPanel: React.FC = () => {
  const {
    data,
    upsertStaffMember,
    deleteStaffMember,
    reorderStaffMember,
    reorderStaffMembers,
    upsertNonAcademicStaffMember,
    deleteNonAcademicStaffMember,
    reorderNonAcademicStaffMember,
    reorderNonAcademicStaffMembers,
    uploadAdminImage,
    showToast,
  } = useSchoolData();

  const [activeSubTab, setActiveSubTab] = useState<StaffAdminTab>('academic');

  // Academic Teachers form state
  const [editingMember, setEditingMember] = useState<StaffMember | null>(null);
  const [isCreatingTeacher, setIsCreatingTeacher] = useState(false);
  const teacherFileInputRef = useRef<HTMLInputElement>(null);

  // Non-Academic Staff form state
  const [editingNonAcademic, setEditingNonAcademic] =
    useState<NonAcademicStaffMember | null>(null);
  const [isCreatingNonAcademic, setIsCreatingNonAcademic] = useState(false);
  const nonAcademicFileInputRef = useRef<HTMLInputElement>(null);

  const nonAcademicStaff = data.nonAcademicStaffMembers || [];

  const teacherSortable = usePointerSortable<StaffMember>({
    groupId: 'admin-staff-teachers',
    items: data.staffMembers,
    getId: (item) => item.id,
    getLabel: (item) => pickText(item.name, 'en') || 'Teacher',
    onReorder: async (nextList) => {
      try {
        await reorderStaffMembers(nextList);
      } catch {
        // Toast handled in SchoolDataContext
      }
    },
  });

  const nonAcademicSortable = usePointerSortable<NonAcademicStaffMember>({
    groupId: 'admin-staff-non-academic',
    items: nonAcademicStaff,
    getId: (item) => item.id,
    getLabel: (item) => pickText(item.name, 'en') || 'Non-Academic Staff',
    onReorder: async (nextList) => {
      try {
        await reorderNonAcademicStaffMembers(nextList);
      } catch {
        // Toast handled in SchoolDataContext
      }
    },
  });

  const startCreateTeacher = () => {
    setActiveSubTab('academic');
    setIsCreatingTeacher(true);
    setEditingMember({
      id: `staff-${Date.now()}`,
      name: { en: '', ta: '' },
      role: { en: '', ta: '' },
      qualifications: { en: '', ta: '' },
      category: 'Secondary',
      photoUrl: '',
      defaultAvatar: 'initials',
    });
  };

  const startCreateNonAcademic = () => {
    setActiveSubTab('nonAcademic');
    setIsCreatingNonAcademic(true);
    setEditingNonAcademic({
      id: `na-staff-${Date.now()}`,
      name: { en: '', ta: '' },
      role: { en: '', ta: '' },
      qualifications: { en: '', ta: '' },
      photoUrl: '',
      defaultAvatar: 'initials',
    });
  };

  const handleTeacherPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !editingMember) return;
    try {
      const dataUrl = await uploadAdminImage(file, { maxDimension: 800, quality: 0.85 });
      setEditingMember({ ...editingMember, photoUrl: dataUrl });
      showToast('Teacher photo uploaded.');
    } catch (err) {
      if (err instanceof Error && err.name !== 'UnauthorizedError') {
        showToast(err.message || 'Failed to load image.', 'error');
      }
    }
  };

  const handleNonAcademicPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !editingNonAcademic) return;
    try {
      const dataUrl = await uploadAdminImage(file, { maxDimension: 800, quality: 0.85 });
      setEditingNonAcademic({ ...editingNonAcademic, photoUrl: dataUrl });
      showToast('Staff photo uploaded.');
    } catch (err) {
      if (err instanceof Error && err.name !== 'UnauthorizedError') {
        showToast(err.message || 'Failed to load image.', 'error');
      }
    }
  };

  const handleSaveTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMember) return;

    if (!hasAnyText(editingMember.name)) {
      showToast('Please enter the teacher name in English or Tamil.', 'error');
      return;
    }
    if (!hasAnyText(editingMember.role)) {
      showToast('Please enter the subject or role in English or Tamil.', 'error');
      return;
    }

    const cleanedQual = cleanBilingual(editingMember.qualifications);
    try {
      await upsertStaffMember({
        ...editingMember,
        photoUrl: editingMember.photoUrl.trim(),
        name: cleanBilingual(editingMember.name),
        role: cleanBilingual(editingMember.role),
        qualifications: hasAnyText(cleanedQual) ? cleanedQual : undefined,
      });
      setEditingMember(null);
      setIsCreatingTeacher(false);
    } catch {
      // Toast error handled in SchoolDataContext
    }
  };

  const handleSaveNonAcademic = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingNonAcademic) return;

    if (!hasAnyText(editingNonAcademic.name)) {
      showToast('Please enter the staff member name in English or Tamil.', 'error');
      return;
    }
    if (!hasAnyText(editingNonAcademic.role)) {
      showToast('Please enter the designation or role in English or Tamil.', 'error');
      return;
    }

    const cleanedQual = cleanBilingual(editingNonAcademic.qualifications);
    try {
      await upsertNonAcademicStaffMember({
        ...editingNonAcademic,
        photoUrl: editingNonAcademic.photoUrl.trim(),
        name: cleanBilingual(editingNonAcademic.name),
        role: cleanBilingual(editingNonAcademic.role),
        qualifications: hasAnyText(cleanedQual) ? cleanedQual : undefined,
      });
      setEditingNonAcademic(null);
      setIsCreatingNonAcademic(false);
    } catch {
      // Toast error handled in SchoolDataContext
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-200 dark:border-stone-800">
        <div>
          <h2 className="font-display text-2xl font-semibold text-stone-900 dark:text-stone-50">
            Staff Directory (பணியாளர் குழாம்)
          </h2>
          <p className="text-sm text-stone-500 dark:text-stone-400">
            Manage both Teachers (ஆசிரியர்கள்) and Non-Academic Staff (கல்விசாரா ஊழியர்கள்). Enter English, Tamil, or both.
          </p>
        </div>

        <button
          type="button"
          onClick={activeSubTab === 'academic' ? startCreateTeacher : startCreateNonAcademic}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold text-white w-full sm:w-auto shrink-0 cursor-pointer hover:opacity-90"
          style={{ backgroundColor: 'var(--brand-primary)' }}
        >
          <UserPlus className="w-4 h-4" aria-hidden="true" />
          <span>
            {activeSubTab === 'academic' ? 'Add Teacher' : 'Add Non-Academic Staff'}
          </span>
        </button>
      </div>

      {/* Sub-Tabs Switcher: Teachers vs Non-Academic Staff */}
      <div className="flex flex-wrap gap-2 p-1.5 rounded-xl bg-stone-200/70 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 w-full sm:w-fit">
        <button
          type="button"
          onClick={() => setActiveSubTab('academic')}
          className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
            activeSubTab === 'academic'
              ? 'bg-white dark:bg-stone-800 text-stone-950 dark:text-white shadow-sm'
              : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
          }`}
        >
          <GraduationCap className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Teachers / ஆசிரியர்கள் ({data.staffMembers.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('nonAcademic')}
          className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
            activeSubTab === 'nonAcademic'
              ? 'bg-white dark:bg-stone-800 text-stone-950 dark:text-white shadow-sm'
              : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
          }`}
        >
          <Briefcase className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Non-Academic Staff / கல்விசாரா ஊழியர்கள் ({nonAcademicStaff.length})</span>
        </button>
      </div>

      {activeSubTab === 'academic' ? (
        <>
          {editingMember && (
            <form
              onSubmit={handleSaveTeacher}
              className="rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 p-6 space-y-4 shadow-sm"
            >
              <div className="flex items-center justify-between pb-3 border-b border-stone-200 dark:border-stone-800">
                <h3 className="text-base font-semibold text-stone-900 dark:text-stone-100">
                  {isCreatingTeacher ? 'Add Teacher Profile' : 'Edit Teacher Profile'}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setEditingMember(null);
                    setIsCreatingTeacher(false);
                  }}
                  className="p-1.5 rounded-lg text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer"
                  aria-label="Cancel editing"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                <div className="lg:col-span-3 space-y-3">
                  <span className="block text-xs font-semibold text-stone-600 dark:text-stone-300">
                    Portrait (Optional)
                  </span>
                  <div className="w-28 h-28 rounded-xl overflow-hidden border border-stone-200 dark:border-stone-700 bg-stone-100 dark:bg-stone-800 flex items-center justify-center text-2xl">
                    <ProfileAvatar
                      photoUrl={editingMember.photoUrl}
                      defaultAvatar={editingMember.defaultAvatar || 'initials'}
                      name={pickText(editingMember.name, 'en') || 'Teacher'}
                      iconSizeClass="w-12 h-12"
                    />
                  </div>

                  <input
                    ref={teacherFileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => void handleTeacherPhotoUpload(e)}
                    className="hidden"
                  />
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => teacherFileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-stone-300 dark:border-stone-700 bg-[#FBF9F5] dark:bg-stone-950 text-stone-800 dark:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{editingMember.photoUrl ? 'Change Photo' : 'Upload Image'}</span>
                    </button>
                    {editingMember.photoUrl && (
                      <button
                        type="button"
                        onClick={() => setEditingMember({ ...editingMember, photoUrl: '' })}
                        className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-red-600 dark:text-red-400 border border-stone-200 dark:border-stone-700 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                      >
                        Remove
                      </button>
                    )}
                  </div>

                  <DefaultAvatarPicker
                    compact
                    value={editingMember.defaultAvatar || 'initials'}
                    namePreview={pickText(editingMember.name, 'en') || 'Teacher'}
                    onChange={(choice) =>
                      setEditingMember({ ...editingMember, defaultAvatar: choice })
                    }
                  />
                </div>

                <div className="lg:col-span-9 space-y-3.5">
                  <div className="sm:max-w-xs">
                    <label className="block text-xs font-semibold text-stone-600 dark:text-stone-300 mb-1">
                      Section Category *
                    </label>
                    <select
                      value={editingMember.category}
                      onChange={(e) =>
                        setEditingMember({
                          ...editingMember,
                          category: e.target.value as StaffSectionCategory,
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg text-sm border border-stone-200 dark:border-stone-700 bg-[#FBF9F5] dark:bg-stone-950"
                    >
                      {SECTION_OPTIONS.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-semibold text-stone-600 dark:text-stone-300 mb-1">
                        Full Name (English — optional if Tamil entered)
                      </label>
                      <input
                        type="text"
                        value={editingMember.name.en}
                        onChange={(e) =>
                          setEditingMember({
                            ...editingMember,
                            name: { ...editingMember.name, en: e.target.value },
                          })
                        }
                        placeholder="e.g., Mrs. K. Sivasubramaniam"
                        className="w-full px-3 py-2 rounded-lg text-sm border border-stone-200 dark:border-stone-700 bg-[#FBF9F5] dark:bg-stone-950"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-stone-600 dark:text-stone-300 mb-1">
                        Full Name (தமிழ் — optional if English entered)
                      </label>
                      <input
                        type="text"
                        value={editingMember.name.ta}
                        onChange={(e) =>
                          setEditingMember({
                            ...editingMember,
                            name: { ...editingMember.name, ta: e.target.value },
                          })
                        }
                        placeholder="திருமதி க. சிவசுப்பிரமணியம்"
                        className="w-full px-3 py-2 rounded-lg text-sm border border-stone-200 dark:border-stone-700 bg-[#FBF9F5] dark:bg-stone-950"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-semibold text-stone-600 dark:text-stone-300 mb-1">
                        Subject / Role (English — optional if Tamil entered)
                      </label>
                      <input
                        type="text"
                        value={editingMember.role.en}
                        onChange={(e) =>
                          setEditingMember({
                            ...editingMember,
                            role: { ...editingMember.role, en: e.target.value },
                          })
                        }
                        placeholder="e.g., Senior Teacher — Combined Mathematics"
                        className="w-full px-3 py-2 rounded-lg text-sm border border-stone-200 dark:border-stone-700 bg-[#FBF9F5] dark:bg-stone-950"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-stone-600 dark:text-stone-300 mb-1">
                        Subject / Role (தமிழ் — optional if English entered)
                      </label>
                      <input
                        type="text"
                        value={editingMember.role.ta}
                        onChange={(e) =>
                          setEditingMember({
                            ...editingMember,
                            role: { ...editingMember.role, ta: e.target.value },
                          })
                        }
                        placeholder="சிரேஷ்ட ஆசிரியை — இணைந்த கணிதம்"
                        className="w-full px-3 py-2 rounded-lg text-sm border border-stone-200 dark:border-stone-700 bg-[#FBF9F5] dark:bg-stone-950"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-semibold text-stone-600 dark:text-stone-300 mb-1">
                        Qualifications (English, Optional)
                      </label>
                      <input
                        type="text"
                        value={editingMember.qualifications?.en || ''}
                        onChange={(e) =>
                          setEditingMember({
                            ...editingMember,
                            qualifications: {
                              en: e.target.value,
                              ta: editingMember.qualifications?.ta || '',
                            },
                          })
                        }
                        placeholder="e.g., B.Sc. (Hons) Jaffna, PGDE"
                        className="w-full px-3 py-2 rounded-lg text-sm border border-stone-200 dark:border-stone-700 bg-[#FBF9F5] dark:bg-stone-950"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-stone-600 dark:text-stone-300 mb-1">
                        Qualifications (தமிழ், Optional)
                      </label>
                      <input
                        type="text"
                        value={editingMember.qualifications?.ta || ''}
                        onChange={(e) =>
                          setEditingMember({
                            ...editingMember,
                            qualifications: {
                              en: editingMember.qualifications?.en || '',
                              ta: e.target.value,
                            },
                          })
                        }
                        placeholder="B.Sc. (Hons) யாழ்ப்பாணம், PGDE"
                        className="w-full px-3 py-2 rounded-lg text-sm border border-stone-200 dark:border-stone-700 bg-[#FBF9F5] dark:bg-stone-950"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingMember(null);
                        setIsCreatingTeacher(false);
                      }}
                      className="px-4 py-2 rounded-lg text-sm border border-stone-300 dark:border-stone-700 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-lg text-sm font-semibold text-white cursor-pointer hover:opacity-90"
                      style={{ backgroundColor: 'var(--brand-primary)' }}
                    >
                      {isCreatingTeacher ? 'Add Teacher' : 'Save Changes'}
                    </button>
                  </div>
                </div>
              </div>
            </form>
          )}

          {data.staffMembers.length === 0 ? (
            <div className="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-10 text-center text-sm text-stone-500 dark:text-stone-400">
              No teacher profiles yet. Click &quot;Add Teacher&quot; to add a faculty member.
            </div>
          ) : (
            <div className="space-y-3">
              {data.staffMembers.map((member, index) => {
                const displayName = pickText(member.name, 'en');
                const displayRole = pickText(member.role, 'en');
                const displayQual = pickText(member.qualifications, 'en');
                return (
                  <div
                    key={member.id}
                    {...teacherSortable.getItemProps(member.id)}
                    className={`rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${teacherSortable.getItemDragClass(
                      member.id,
                      index
                    )}`}
                  >
                    <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
                      <DragHandle
                        {...teacherSortable.getHandleProps(member, index)}
                        label="Drag to reorder teacher"
                      />
                      <span className="font-mono-num text-xs font-semibold text-stone-400 w-6 shrink-0 text-center">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <div className="w-14 h-14 rounded-xl overflow-hidden bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 shrink-0 flex items-center justify-center text-sm">
                        <ProfileAvatar
                          photoUrl={member.photoUrl}
                          defaultAvatar={member.defaultAvatar || 'initials'}
                          name={displayName}
                          iconSizeClass="w-7 h-7"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[var(--brand-primary)] dark:text-[var(--brand-accent)]">
                          {member.category}
                        </div>
                        <h4 className="font-semibold text-sm text-stone-900 dark:text-stone-100 truncate">
                          {displayName}
                        </h4>
                        <p className="text-xs text-stone-600 dark:text-stone-300 truncate">
                          {displayRole}
                          {displayQual ? ` · ${displayQual}` : ''}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                      <OrderArrowButtons
                        index={index}
                        total={data.staffMembers.length}
                        onMoveUp={() => void reorderStaffMember(member.id, 'up').catch(() => undefined)}
                        onMoveDown={() => void reorderStaffMember(member.id, 'down').catch(() => undefined)}
                        upLabel="Move teacher up"
                        downLabel="Move teacher down"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setIsCreatingTeacher(false);
                          setEditingMember({
                            ...member,
                            category: member.category === 'Primary' ? 'Primary' : 'Secondary',
                            qualifications: member.qualifications
                              ? { ...member.qualifications }
                              : { en: '', ta: '' },
                          });
                        }}
                        className="p-2 rounded-lg border border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer"
                        title="Edit teacher"
                        aria-label="Edit teacher"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void deleteStaffMember(member.id).catch(() => undefined)}
                        className="p-2 rounded-lg border border-stone-200 dark:border-stone-700 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                        title="Delete teacher"
                        aria-label="Delete teacher"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      ) : (
        <>
          {editingNonAcademic && (
            <form
              onSubmit={handleSaveNonAcademic}
              className="rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 p-6 space-y-4 shadow-sm"
            >
              <div className="flex items-center justify-between pb-3 border-b border-stone-200 dark:border-stone-800">
                <h3 className="text-base font-semibold text-stone-900 dark:text-stone-100">
                  {isCreatingNonAcademic
                    ? 'Add Non-Academic Staff Profile'
                    : 'Edit Non-Academic Staff Profile'}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setEditingNonAcademic(null);
                    setIsCreatingNonAcademic(false);
                  }}
                  className="p-1.5 rounded-lg text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer"
                  aria-label="Cancel editing"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                <div className="lg:col-span-3 space-y-3">
                  <span className="block text-xs font-semibold text-stone-600 dark:text-stone-300">
                    Portrait (Optional)
                  </span>
                  <div className="w-28 h-28 rounded-xl overflow-hidden border border-stone-200 dark:border-stone-700 bg-stone-100 dark:bg-stone-800 flex items-center justify-center text-2xl">
                    <ProfileAvatar
                      photoUrl={editingNonAcademic.photoUrl}
                      defaultAvatar={editingNonAcademic.defaultAvatar || 'initials'}
                      name={pickText(editingNonAcademic.name, 'en') || 'Staff'}
                      iconSizeClass="w-12 h-12"
                    />
                  </div>

                  <input
                    ref={nonAcademicFileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => void handleNonAcademicPhotoUpload(e)}
                    className="hidden"
                  />
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => nonAcademicFileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-stone-300 dark:border-stone-700 bg-[#FBF9F5] dark:bg-stone-950 text-stone-800 dark:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{editingNonAcademic.photoUrl ? 'Change Photo' : 'Upload Image'}</span>
                    </button>
                    {editingNonAcademic.photoUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          setEditingNonAcademic({ ...editingNonAcademic, photoUrl: '' })
                        }
                        className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-red-600 dark:text-red-400 border border-stone-200 dark:border-stone-700 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                      >
                        Remove
                      </button>
                    )}
                  </div>

                  <DefaultAvatarPicker
                    compact
                    value={editingNonAcademic.defaultAvatar || 'initials'}
                    namePreview={pickText(editingNonAcademic.name, 'en') || 'Staff'}
                    onChange={(choice) =>
                      setEditingNonAcademic({ ...editingNonAcademic, defaultAvatar: choice })
                    }
                  />
                </div>

                <div className="lg:col-span-9 space-y-3.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-semibold text-stone-600 dark:text-stone-300 mb-1">
                        Full Name (English — optional if Tamil entered)
                      </label>
                      <input
                        type="text"
                        value={editingNonAcademic.name.en}
                        onChange={(e) =>
                          setEditingNonAcademic({
                            ...editingNonAcademic,
                            name: { ...editingNonAcademic.name, en: e.target.value },
                          })
                        }
                        placeholder="e.g., Mrs. T. Kanagalingam"
                        className="w-full px-3 py-2 rounded-lg text-sm border border-stone-200 dark:border-stone-700 bg-[#FBF9F5] dark:bg-stone-950"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-stone-600 dark:text-stone-300 mb-1">
                        Full Name (தமிழ் — optional if English entered)
                      </label>
                      <input
                        type="text"
                        value={editingNonAcademic.name.ta}
                        onChange={(e) =>
                          setEditingNonAcademic({
                            ...editingNonAcademic,
                            name: { ...editingNonAcademic.name, ta: e.target.value },
                          })
                        }
                        placeholder="திருமதி த. கனகலிங்கம்"
                        className="w-full px-3 py-2 rounded-lg text-sm border border-stone-200 dark:border-stone-700 bg-[#FBF9F5] dark:bg-stone-950"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-semibold text-stone-600 dark:text-stone-300 mb-1">
                        Designation / Role (English — optional if Tamil entered)
                      </label>
                      <input
                        type="text"
                        value={editingNonAcademic.role.en}
                        onChange={(e) =>
                          setEditingNonAcademic({
                            ...editingNonAcademic,
                            role: { ...editingNonAcademic.role, en: e.target.value },
                          })
                        }
                        placeholder="e.g., School Management Assistant · Office"
                        className="w-full px-3 py-2 rounded-lg text-sm border border-stone-200 dark:border-stone-700 bg-[#FBF9F5] dark:bg-stone-950"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-stone-600 dark:text-stone-300 mb-1">
                        Designation / Role (தமிழ் — optional if English entered)
                      </label>
                      <input
                        type="text"
                        value={editingNonAcademic.role.ta}
                        onChange={(e) =>
                          setEditingNonAcademic({
                            ...editingNonAcademic,
                            role: { ...editingNonAcademic.role, ta: e.target.value },
                          })
                        }
                        placeholder="பாடசாலை முகாமைத்துவ உதவியாளர் · அலுவலகம்"
                        className="w-full px-3 py-2 rounded-lg text-sm border border-stone-200 dark:border-stone-700 bg-[#FBF9F5] dark:bg-stone-950"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-semibold text-stone-600 dark:text-stone-300 mb-1">
                        Department / Qualifications (English, Optional)
                      </label>
                      <input
                        type="text"
                        value={editingNonAcademic.qualifications?.en || ''}
                        onChange={(e) =>
                          setEditingNonAcademic({
                            ...editingNonAcademic,
                            qualifications: {
                              en: e.target.value,
                              ta: editingNonAcademic.qualifications?.ta || '',
                            },
                          })
                        }
                        placeholder="e.g., Office Administration & Student Records"
                        className="w-full px-3 py-2 rounded-lg text-sm border border-stone-200 dark:border-stone-700 bg-[#FBF9F5] dark:bg-stone-950"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-stone-600 dark:text-stone-300 mb-1">
                        Department / Qualifications (தமிழ், Optional)
                      </label>
                      <input
                        type="text"
                        value={editingNonAcademic.qualifications?.ta || ''}
                        onChange={(e) =>
                          setEditingNonAcademic({
                            ...editingNonAcademic,
                            qualifications: {
                              en: editingNonAcademic.qualifications?.en || '',
                              ta: e.target.value,
                            },
                          })
                        }
                        placeholder="அலுவலக நிர்வாகம் மற்றும் மாணவர் ஆவணங்கள்"
                        className="w-full px-3 py-2 rounded-lg text-sm border border-stone-200 dark:border-stone-700 bg-[#FBF9F5] dark:bg-stone-950"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingNonAcademic(null);
                        setIsCreatingNonAcademic(false);
                      }}
                      className="px-4 py-2 rounded-lg text-sm border border-stone-300 dark:border-stone-700 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-lg text-sm font-semibold text-white cursor-pointer hover:opacity-90"
                      style={{ backgroundColor: 'var(--brand-primary)' }}
                    >
                      {isCreatingNonAcademic ? 'Add Staff Member' : 'Save Changes'}
                    </button>
                  </div>
                </div>
              </div>
            </form>
          )}

          {nonAcademicStaff.length === 0 ? (
            <div className="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-10 text-center text-sm text-stone-500 dark:text-stone-400">
              No non-academic staff profiles yet. Click &quot;Add Non-Academic Staff&quot; to add administrative, laboratory, library, or support staff.
            </div>
          ) : (
            <div className="space-y-3">
              {nonAcademicStaff.map((member, index) => {
                const displayName = pickText(member.name, 'en');
                const displayRole = pickText(member.role, 'en');
                const displayQual = pickText(member.qualifications, 'en');
                return (
                  <div
                    key={member.id}
                    {...nonAcademicSortable.getItemProps(member.id)}
                    className={`rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${nonAcademicSortable.getItemDragClass(
                      member.id,
                      index
                    )}`}
                  >
                    <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
                      <DragHandle
                        {...nonAcademicSortable.getHandleProps(member, index)}
                        label="Drag to reorder staff member"
                      />
                      <span className="font-mono-num text-xs font-semibold text-stone-400 w-6 shrink-0 text-center">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <div className="w-14 h-14 rounded-xl overflow-hidden bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 shrink-0 flex items-center justify-center text-sm">
                        <ProfileAvatar
                          photoUrl={member.photoUrl}
                          defaultAvatar={member.defaultAvatar || 'initials'}
                          name={displayName}
                          iconSizeClass="w-7 h-7"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[var(--brand-primary)] dark:text-[var(--brand-accent)]">
                          Non-Academic Staff
                        </div>
                        <h4 className="font-semibold text-sm text-stone-900 dark:text-stone-100 truncate">
                          {displayName}
                        </h4>
                        <p className="text-xs text-stone-600 dark:text-stone-300 truncate">
                          {displayRole}
                          {displayQual ? ` · ${displayQual}` : ''}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                      <OrderArrowButtons
                        index={index}
                        total={nonAcademicStaff.length}
                        onMoveUp={() =>
                          void reorderNonAcademicStaffMember(member.id, 'up').catch(() => undefined)
                        }
                        onMoveDown={() =>
                          void reorderNonAcademicStaffMember(member.id, 'down').catch(
                            () => undefined
                          )
                        }
                        upLabel="Move non-academic staff up"
                        downLabel="Move non-academic staff down"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setIsCreatingNonAcademic(false);
                          setEditingNonAcademic({
                            ...member,
                            qualifications: member.qualifications
                              ? { ...member.qualifications }
                              : { en: '', ta: '' },
                          });
                        }}
                        className="p-2 rounded-lg border border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer"
                        title="Edit staff member"
                        aria-label="Edit non-academic staff member"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void deleteNonAcademicStaffMember(member.id).catch(() => undefined)
                        }
                        className="p-2 rounded-lg border border-stone-200 dark:border-stone-700 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                        title="Delete staff member"
                        aria-label="Delete non-academic staff member"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      <SortableDragOverlay state={teacherSortable.dragState} />
      <SortableDragOverlay state={nonAcademicSortable.dragState} />
    </div>
  );
};
