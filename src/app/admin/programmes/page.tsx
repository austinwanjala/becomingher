'use client';

import { useState, useRef, useEffect } from 'react';
import {
  BookOpen,
  Plus,
  Edit2,
  Trash2,
  ChevronDown,
  ChevronUp,
  FileText,
  HelpCircle,
  Save,
  CheckCircle2,
  UploadCloud,
  Lock,
  Download,
  ExternalLink,
  FileCheck,
  X,
  Award,
  Layers,
  AlertCircle,
  Image as ImageIcon,
  Loader2
} from 'lucide-react';
import { store } from '@/lib/store';
import { Programme, ProgrammeModule, ProgrammeLesson, ReflectionQuestion, ProgrammeBook, ModuleDocument } from '@/types';
import { createClient } from '@/utils/supabase/client';

import { getProgrammeById, saveProgramme } from '@/lib/programmes';

export default function AdminProgrammesPage() {
  const [allProgrammes, setAllProgrammes] = useState<Programme[]>([]);
  const [programme, setProgramme] = useState<Programme | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedModuleId, setSelectedModuleId] = useState<string>('');

  // Module document upload state
  const [docTitle, setDocTitle] = useState('');
  const [docDescription, setDocDescription] = useState('');
  const [isUploadingDoc, setIsUploadingDoc] = useState(false);
  const [docUploadNotification, setDocUploadNotification] = useState<string | null>(null);
  const docFileInputRef = useRef<HTMLInputElement>(null);

  // Programme & book cover image state
  const [programmeImageUrl, setProgrammeImageUrl] = useState('');
  const [isUploadingProgImage, setIsUploadingProgImage] = useState(false);
  const [isSavingProgImage, setIsSavingProgImage] = useState(false);
  const [isUploadingBookCover, setIsUploadingBookCover] = useState(false);
  const progImageInputRef = useRef<HTMLInputElement>(null);
  const bookCoverInputRef = useRef<HTMLInputElement>(null);
  
  useEffect(() => {
    const fetchProgrammes = async () => {
      const supabase = createClient();
      const { data } = await supabase.from('programmes').select('*').order('created_at', { ascending: true });
      if (data && data.length > 0) {
        setAllProgrammes(data);
        setProgramme(data[0]);
        if (data[0].modules && data[0].modules.length > 0) {
          setSelectedModuleId(data[0].modules[0].id);
        }
      } else {
        console.warn('No programmes found in DB');
      }
      setIsLoading(false);
    };
    fetchProgrammes();
  }, []);

  const handleProgrammeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selected = allProgrammes.find(p => p.id === e.target.value);
    if (selected) {
      setProgramme(selected);
      if (selected.modules && selected.modules.length > 0) {
        setSelectedModuleId(selected.modules[0].id);
      } else {
        setSelectedModuleId('');
      }
    }
  };

  const safeModules = programme?.modules || [];
  const selectedModule = safeModules.find((m) => m.id === selectedModuleId) || safeModules[0];

  const [isEditingLesson, setIsEditingLesson] = useState<ProgrammeLesson | null>(null);
  const [lessonTitle, setLessonTitle] = useState('');
  const [lessonDuration, setLessonDuration] = useState('15 mins');
  const [lessonContent, setLessonContent] = useState('');

  // Module edit state
  const [isEditingModuleMeta, setIsEditingModuleMeta] = useState(false);
  const [moduleTitleEdit, setModuleTitleEdit] = useState('');
  const [moduleDescEdit, setModuleDescEdit] = useState('');

  // Lesson creation state
  const [isCreatingLesson, setIsCreatingLesson] = useState(false);
  const [newLessonTitle, setNewLessonTitle] = useState('');
  const [newLessonDuration, setNewLessonDuration] = useState('15 mins');
  const [newLessonDescription, setNewLessonDescription] = useState('');
  const [newLessonContent, setNewLessonContent] = useState('');

  const [newQuestionText, setNewQuestionText] = useState('');

  const [isEditingBook, setIsEditingBook] = useState(false);
  const [bookTitle, setBookTitle] = useState('Becoming Her: The Sacred Companion Workbook & Reflective Manifesto');
  const [bookAuthor, setBookAuthor] = useState('Lead Coach Zipporah Karanja');
  const [bookDescription, setBookDescription] = useState(
    'A structured 142-page digital workbook containing weekly reflective frameworks, habit architecture matrices, and somatic journaling exercises accompanying the Guided Digital Programme.'
  );
  const [bookPageCount, setBookPageCount] = useState<number>(142);
  const [bookCoverUrl, setBookCoverUrl] = useState(
    'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=800'
  );
  const [bookFileName, setBookFileName] = useState('becoming-her-companion-workbook.pdf');
  const [bookFileSize, setBookFileSize] = useState('8.4 MB');
  const [bookFileType, setBookFileType] = useState('PDF');
  const [bookFileUrl, setBookFileUrl] = useState('/materials/becoming-her-companion-workbook.pdf');
  const [bookSelarProductId, setBookSelarProductId] = useState('');
  const [bookSelarProductUrl, setBookSelarProductUrl] = useState('');
  
  useEffect(() => {
    setProgrammeImageUrl(programme?.image_url || '');
  }, [programme?.id, programme?.image_url]);

  useEffect(() => {
    if (programme?.book) {
      setBookTitle(programme.book.title);
      setBookAuthor(programme.book.author || '');
      setBookDescription(programme.book.description || '');
      setBookPageCount(programme.book.page_count || 0);
      setBookCoverUrl(programme.book.cover_image_url || '');
      setBookFileName(programme.book.file_name);
      setBookFileSize(programme.book.file_size || '');
      setBookFileType(programme.book.file_type || 'PDF');
      setBookFileUrl(programme.book.file_url);
      setBookSelarProductId(programme.book.selar_product_id || '');
      setBookSelarProductUrl(programme.book.selar_product_url || '');
    } else {
      setBookTitle('');
      setBookAuthor('Lead Coach Zipporah Karanja');
      setBookDescription('');
      setBookPageCount(0);
      setBookCoverUrl('');
      setBookFileName('');
      setBookFileSize('');
      setBookFileType('PDF');
      setBookFileUrl('');
      setBookSelarProductId('');
      setBookSelarProductUrl('');
    }
  }, [programme?.id, programme?.book]);

  const [bookNotification, setBookNotification] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isUploading, setIsUploading] = useState(false);

  const handleProgrammeImageUpload = async (file: File) => {
    if (!programme) return;
    if (!file.type.startsWith('image/')) {
      setBookNotification('Please select an image file (PNG, JPG, WebP, GIF, AVIF).');
      setTimeout(() => setBookNotification(null), 5000);
      return;
    }

    setIsUploadingProgImage(true);
    setBookNotification('Uploading programme image...');
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', 'programmes');

      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: formData
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.url) {
        throw new Error(data.error || 'Failed to upload image');
      }

      const uploadedUrl = data.url as string;
      setProgrammeImageUrl(uploadedUrl);

      const updatedProgramme = { ...programme, image_url: uploadedUrl };
      const saveRes = await saveProgramme(updatedProgramme);
      if (!saveRes.success) {
        throw new Error(saveRes.error || 'Image uploaded, but failed to save programme.');
      }

      setProgramme(updatedProgramme);
      setAllProgrammes((prev) => prev.map((p) => (p.id === updatedProgramme.id ? updatedProgramme : p)));
      store.addAuditLog('PROGRAMME_IMAGE_UPDATED', 'CURRICULUM', `Display image updated for ${programme.title}`);
      setBookNotification('Programme display image uploaded & synced across the website!');
    } catch (err: any) {
      console.error('Programme image upload failed:', err);
      setBookNotification(`Image upload failed: ${err.message}`);
    } finally {
      setIsUploadingProgImage(false);
      setTimeout(() => setBookNotification(null), 5000);
    }
  };

  const handleSaveProgrammeImage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!programme) return;
    const trimmed = programmeImageUrl.trim();
    if (!trimmed) {
      setBookNotification('Please enter an image URL or upload an image file.');
      setTimeout(() => setBookNotification(null), 4000);
      return;
    }

    setIsSavingProgImage(true);
    try {
      const updatedProgramme = { ...programme, image_url: trimmed };
      const saveRes = await saveProgramme(updatedProgramme);
      if (!saveRes.success) {
        throw new Error(saveRes.error || 'Failed to save programme image');
      }

      setProgramme(updatedProgramme);
      setAllProgrammes((prev) => prev.map((p) => (p.id === updatedProgramme.id ? updatedProgramme : p)));
      store.addAuditLog('PROGRAMME_IMAGE_UPDATED', 'CURRICULUM', `Display image URL updated for ${programme.title}`);
      setBookNotification('Programme display image saved & synced across the website!');
    } catch (err: any) {
      console.error('Save programme image failed:', err);
      setBookNotification(`Save failed: ${err.message}`);
    } finally {
      setIsSavingProgImage(false);
      setTimeout(() => setBookNotification(null), 5000);
    }
  };

  const handleBookCoverUpload = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setBookNotification('Please select an image file (PNG, JPG, WebP, GIF, AVIF).');
      setTimeout(() => setBookNotification(null), 5000);
      return;
    }

    setIsUploadingBookCover(true);
    setBookNotification('Uploading book cover image...');
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', 'books');

      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: formData
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.url) {
        throw new Error(data.error || 'Failed to upload book cover image');
      }

      setBookCoverUrl(data.url);
      setBookNotification('Book cover uploaded! Click "Save Book Details & Enable Lock" to apply.');
    } catch (err: any) {
      console.error('Book cover upload failed:', err);
      setBookNotification(`Cover upload failed: ${err.message}`);
    } finally {
      setIsUploadingBookCover(false);
      setTimeout(() => setBookNotification(null), 5000);
    }
  };

  const handleFileUpload = async (file: File) => {
    setIsUploading(true);
    setBookNotification('Uploading file to storage...');

    try {
      const sizeInMb = (file.size / (1024 * 1024)).toFixed(1);
      const sizeStr = `${sizeInMb} MB`;
      const extension = file.name.split('.').pop()?.toUpperCase() || 'PDF';

      setBookFileName(file.name);
      setBookFileSize(sizeStr);
      setBookFileType(extension);

      const supabase = createClient();
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
      const filePath = `products/${fileName}`;

      const { error } = await supabase.storage
        .from('materials')
        .upload(filePath, file);

      if (error) throw error;

      const { data: publicUrlData } = supabase.storage
        .from('materials')
        .getPublicUrl(filePath);

      setBookFileUrl(publicUrlData.publicUrl);
      setBookNotification(`File "${file.name}" (${sizeStr}) uploaded successfully. Click "Save Book Details" below.`);
    } catch (err: any) {
      console.error('Upload failed:', err);
      setBookNotification(`Upload failed: ${err.message}`);
    } finally {
      setIsUploading(false);
      setTimeout(() => setBookNotification(null), 5000);
    }
  };

  const handleSaveBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!programme) return;

    const updatedBook = {
      id: programme.book?.id || `book-${Date.now()}`,
      programme_id: programme.id,
      title: bookTitle,
      author: bookAuthor,
      description: bookDescription,
      page_count: bookPageCount,
      cover_image_url: bookCoverUrl,
      file_name: bookFileName,
      file_size: bookFileSize,
      file_type: bookFileType,
      file_url: bookFileUrl,
      selar_product_id: (() => {
        let id = bookSelarProductId.trim();
        if ((!id || id === 'v09683c927') && bookSelarProductUrl) {
          try {
            const clean = bookSelarProductUrl.trim().split('?')[0].replace(/\/$/, '');
            const ext = clean.split('/').pop();
            if (ext) id = ext;
          } catch (_) {}
        }
        return id || '19145490qv';
      })(),
      selar_product_url: bookSelarProductUrl.trim() || 'https://selar.com/19145490qv',
      is_published: true,
      uploaded_at: programme.book?.uploaded_at || new Date().toISOString()
    };

    const updatedProgramme = { ...programme, book: updatedBook };
    setProgramme(updatedProgramme);
    await saveProgramme(updatedProgramme);
    
    setIsEditingBook(false);
    setBookNotification('Accompanying Programme Book saved & synced! Access is locked to paid members.');
    setTimeout(() => setBookNotification(null), 5000);
  };

  const handleRemoveBook = async () => {
    if (!programme) return;
    if (confirm('Are you sure you want to remove the accompanying book from this programme? Members will no longer be able to download it.')) {
      const updatedProgramme = { ...programme, book: null };
      setProgramme(updatedProgramme);
      await saveProgramme(updatedProgramme);
      
      setIsEditingBook(false);
      setBookNotification('Accompanying book removed from programme.');
      setTimeout(() => setBookNotification(null), 5000);
    }
  };

  const handleAddModule = async () => {
    if (!programme) return;
    const safeModules = programme.modules || [];
    const newModNumber = safeModules.length + 1;
    const newMod: ProgrammeModule = {
      id: `mod-${Date.now()}`,
      programme_id: programme.id,
      title: `Module ${newModNumber}: New Curriculum Stage`,
      description: 'Describe the transformation and core inquiry of this module.',
      order: newModNumber,
      lessons: [
        {
          id: `les-${Date.now()}-1`,
          title: 'Foundation Principles',
          duration: '15 mins',
          description: 'Introduction to this stage.',
          content: 'Add your lesson wisdom and reflective frameworks here.',
          order: 1
        }
      ],
      reflection_questions: [
        {
          id: `ref-${Date.now()}-1`,
          question: 'What is your core inquiry for this stage?',
          placeholder: 'Type your reflection...',
          order: 1
        }
      ]
    };

    const updatedModules = [...safeModules, newMod];
    const updatedProgramme = { ...programme, modules: updatedModules };
    
    setProgramme(updatedProgramme);
    setSelectedModuleId(newMod.id);
    await saveProgramme(updatedProgramme);
    store.addAuditLog('MODULE_CREATED', 'CURRICULUM', `New module created in ${programme.title}`);
  };

  const handleDeleteProgramme = async () => {
    if (!programme) return;
    const confirm = window.confirm(
      `WARNING: Are you sure you want to permanently delete the entire programme "${programme.title}"?\n\nThis will remove the programme, all its modules, lessons, and uploaded documents from the database.`
    );
    if (!confirm) return;

    try {
      const res = await fetch(`/api/admin/programmes?id=${encodeURIComponent(programme.id)}`, {
        method: 'DELETE'
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || 'Failed to delete programme');
      }

      const remaining = allProgrammes.filter(p => p.id !== programme.id);
      setAllProgrammes(remaining);
      setProgramme(remaining[0] || null);
      setSelectedModuleId(remaining[0]?.modules?.[0]?.id || '');
      store.addAuditLog('PROGRAMME_DELETED', 'CURRICULUM', `Programme "${programme.title}" deleted`);
      alert(`Programme "${programme.title}" was successfully deleted.`);
    } catch (err: any) {
      console.error('Delete programme failed:', err);
      alert(`Delete failed: ${err.message}`);
    }
  };

  const handleDeleteModule = async (modId: string, modTitle: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!programme) return;
    const confirm = window.confirm(
      `Are you sure you want to delete "${modTitle}"?\n\nThis will permanently delete this module, including all its lessons, reflection questions, and uploaded documents.`
    );
    if (!confirm) return;

    const remainingModules = (programme.modules || []).filter(m => m.id !== modId);
    const reordered = remainingModules.map((m, idx) => ({ ...m, order: idx + 1 }));
    const updatedProg = { ...programme, modules: reordered };

    setProgramme(updatedProg);
    setAllProgrammes(prev => prev.map(p => p.id === updatedProg.id ? updatedProg : p));
    if (selectedModuleId === modId) {
      setSelectedModuleId(reordered[0]?.id || '');
    }

    const saveResult = await saveProgramme(updatedProg);
    if (!saveResult.success) {
      alert(`Failed to delete module on server: ${saveResult.error || 'Unknown error'}`);
      return;
    }
    store.addAuditLog('MODULE_DELETED', 'CURRICULUM', `Module "${modTitle}" deleted from ${programme.title}`);
  };

  const startEditModuleMeta = () => {
    if (!selectedModule) return;
    setModuleTitleEdit(selectedModule.title);
    setModuleDescEdit(selectedModule.description || '');
    setIsEditingModuleMeta(true);
  };

  const saveModuleMeta = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!programme || !selectedModule) return;

    const updatedModules = (programme.modules || []).map(m =>
      m.id === selectedModule.id
        ? { ...m, title: moduleTitleEdit.trim(), description: moduleDescEdit.trim() }
        : m
    );

    const updatedProg = { ...programme, modules: updatedModules };
    setProgramme(updatedProg);
    setAllProgrammes(prev => prev.map(p => p.id === updatedProg.id ? updatedProg : p));
    await saveProgramme(updatedProg);
    setIsEditingModuleMeta(false);
    store.addAuditLog('MODULE_UPDATED', 'CURRICULUM', `Module "${moduleTitleEdit}" updated`);
  };

  const handleAddReflectionQuestion = async () => {
    if (!programme || !newQuestionText.trim() || !selectedModule) return;
    const newQ: ReflectionQuestion = {
      id: `ref-q-${Date.now()}`,
      question: newQuestionText.trim(),
      placeholder: 'Type your reflection...',
      order: (selectedModule.reflection_questions || []).length + 1
    };

    const updatedQuestions = [...(selectedModule.reflection_questions || []), newQ];
    const safeModules = programme.modules || [];
    const updatedModules = safeModules.map((m) =>
      m.id === selectedModule.id ? { ...m, reflection_questions: updatedQuestions } : m
    );

    const updatedProgramme = { ...programme, modules: updatedModules };
    setProgramme(updatedProgramme);
    await saveProgramme(updatedProgramme);
    setNewQuestionText('');
    store.addAuditLog('REFLECTION_QUESTION_ADDED', 'CURRICULUM', `Question added to ${selectedModule.title}`);
  };

  const handleDeleteQuestion = async (questionId: string) => {
    if (!programme || !selectedModule) return;
    const confirm = window.confirm('Are you sure you want to delete this reflection question?');
    if (!confirm) return;

    const updatedQuestions = (selectedModule.reflection_questions || []).filter(q => q.id !== questionId);
    const updatedModules = (programme.modules || []).map(m =>
      m.id === selectedModule.id ? { ...m, reflection_questions: updatedQuestions } : m
    );

    const updatedProg = { ...programme, modules: updatedModules };
    setProgramme(updatedProg);
    setAllProgrammes(prev => prev.map(p => p.id === updatedProg.id ? updatedProg : p));
    await saveProgramme(updatedProg);
    store.addAuditLog('REFLECTION_QUESTION_DELETED', 'CURRICULUM', `Question deleted from ${selectedModule.title}`);
  };

  const startEditLesson = (les: ProgrammeLesson) => {
    setIsEditingLesson(les);
    setLessonTitle(les.title);
    setLessonDuration(les.duration);
    setLessonContent(les.content);
  };

  const saveLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!programme || !isEditingLesson || !selectedModule) return;

    const updatedLessons = (selectedModule.lessons || []).map((l) =>
      l.id === isEditingLesson.id
        ? { ...l, title: lessonTitle, duration: lessonDuration, content: lessonContent }
        : l
    );

    const safeModules = programme.modules || [];
    const updatedModules = safeModules.map((m) =>
      m.id === selectedModule.id ? { ...m, lessons: updatedLessons } : m
    );

    const updatedProgramme = { ...programme, modules: updatedModules };
    setProgramme(updatedProgramme);
    await saveProgramme(updatedProgramme);
    
    setIsEditingLesson(null);
    store.addAuditLog('LESSON_UPDATED', 'CURRICULUM', `Lesson "${lessonTitle}" updated`);
  };

  const handleDeleteLesson = async (lessonId: string, lessonTitle: string) => {
    if (!programme || !selectedModule) return;
    const confirm = window.confirm(`Are you sure you want to delete lesson "${lessonTitle}"?`);
    if (!confirm) return;

    const updatedLessons = (selectedModule.lessons || []).filter(l => l.id !== lessonId);
    const updatedModules = (programme.modules || []).map(m =>
      m.id === selectedModule.id ? { ...m, lessons: updatedLessons } : m
    );

    const updatedProg = { ...programme, modules: updatedModules };
    setProgramme(updatedProg);
    setAllProgrammes(prev => prev.map(p => p.id === updatedProg.id ? updatedProg : p));
    await saveProgramme(updatedProg);
    store.addAuditLog('LESSON_DELETED', 'CURRICULUM', `Lesson "${lessonTitle}" deleted from ${selectedModule.title}`);
  };

  const handleCreateLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!programme || !selectedModule || !newLessonTitle.trim()) return;

    const newLes: ProgrammeLesson = {
      id: `les-${Date.now()}`,
      title: newLessonTitle.trim(),
      duration: newLessonDuration.trim() || '15 mins',
      description: newLessonDescription.trim() || newLessonTitle.trim(),
      content: newLessonContent.trim() || 'Add your lesson wisdom and reflective frameworks here.',
      order: (selectedModule.lessons || []).length + 1
    };

    const updatedLessons = [...(selectedModule.lessons || []), newLes];
    const updatedModules = (programme.modules || []).map(m =>
      m.id === selectedModule.id ? { ...m, lessons: updatedLessons } : m
    );

    const updatedProg = { ...programme, modules: updatedModules };
    setProgramme(updatedProg);
    setAllProgrammes(prev => prev.map(p => p.id === updatedProg.id ? updatedProg : p));
    await saveProgramme(updatedProg);

    setIsCreatingLesson(false);
    setNewLessonTitle('');
    setNewLessonDuration('15 mins');
    setNewLessonDescription('');
    setNewLessonContent('');
    store.addAuditLog('LESSON_CREATED', 'CURRICULUM', `Lesson "${newLes.title}" added to ${selectedModule.title}`);
  };

  const handleModuleDocUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !programme || !selectedModule) return;

    setIsUploadingDoc(true);
    setDocUploadNotification('Uploading document to storage...');

    try {
      const supabase = createClient();
      const fileExt = file.name.split('.').pop() || 'pdf';
      const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}-${safeName}`;
      const filePath = `modules/${selectedModule.id}/${fileName}`;

      const { error: uploadErr } = await supabase.storage
        .from('materials')
        .upload(filePath, file);

      if (uploadErr) throw uploadErr;

      const { data: publicUrlData } = supabase.storage
        .from('materials')
        .getPublicUrl(filePath);

      const sizeInMb = (file.size / (1024 * 1024)).toFixed(1);
      const sizeStr = Number(sizeInMb) < 0.1 ? `${(file.size / 1024).toFixed(0)} KB` : `${sizeInMb} MB`;

      const newDoc: ModuleDocument = {
        id: `doc-${Date.now()}`,
        title: docTitle.trim() || file.name.replace(/\.[^/.]+$/, ''),
        description: docDescription.trim() || undefined,
        file_name: file.name,
        file_url: publicUrlData.publicUrl,
        file_size: sizeStr,
        file_type: fileExt.toUpperCase(),
        created_at: new Date().toISOString()
      };

      const updatedModules = (programme.modules || []).map((m) => {
        if (m.id === selectedModule.id) {
          return {
            ...m,
            documents: [...(m.documents || []), newDoc]
          };
        }
        return m;
      });

      const updatedProg = { ...programme, modules: updatedModules };
      setProgramme(updatedProg);
      setAllProgrammes((prev) => prev.map((p) => (p.id === updatedProg.id ? updatedProg : p)));

      const saveRes = await saveProgramme(updatedProg);
      if (!saveRes.success) throw new Error(saveRes.error || 'Failed to save programme');

      setDocTitle('');
      setDocDescription('');
      if (docFileInputRef.current) docFileInputRef.current.value = '';
      setDocUploadNotification(`"${newDoc.title}" successfully attached to ${selectedModule.title}!`);
    } catch (err: any) {
      console.error('Module doc upload failed:', err);
      setDocUploadNotification(`Upload failed: ${err.message}`);
    } finally {
      setIsUploadingDoc(false);
      setTimeout(() => setDocUploadNotification(null), 5000);
    }
  };

  const handleRemoveModuleDoc = async (docId: string) => {
    if (!programme || !selectedModule) return;
    const confirm = window.confirm('Are you sure you want to remove this document from the module?');
    if (!confirm) return;

    const updatedDocs = (selectedModule.documents || []).filter((d) => d.id !== docId);
    const updatedModules = (programme.modules || []).map((m) => {
      if (m.id === selectedModule.id) {
        return { ...m, documents: updatedDocs };
      }
      return m;
    });

    const updatedProg = { ...programme, modules: updatedModules };
    setProgramme(updatedProg);
    setAllProgrammes((prev) => prev.map((p) => (p.id === updatedProg.id ? updatedProg : p)));

    await saveProgramme(updatedProg);
  };

  if (isLoading || !programme) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin text-stone-400">Loading curriculum...</div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-semibold uppercase tracking-widest text-rose-900 bg-rose-100/70 px-2.5 py-0.5 rounded-full">
            Programme Administration
          </span>
          <h1 className="font-serif text-3xl font-semibold text-stone-900 mt-1">
            Curriculum & Book Architect
          </h1>
          <p className="text-xs sm:text-sm text-stone-600">
            Manage course curriculum, lesson frameworks, and the exclusive companion book locked behind paid enrollment.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select 
            className="px-4 py-2.5 rounded-xl border border-stone-200 bg-white text-xs font-medium text-stone-700 shadow-sm outline-none focus:border-rose-300 focus:ring-1 focus:ring-rose-300"
            value={programme?.id || ''}
            onChange={handleProgrammeChange}
          >
            {allProgrammes.map(p => (
              <option key={p.id} value={p.id}>{p.title}</option>
            ))}
          </select>
          <button
            onClick={handleAddModule}
            className="px-4 py-2.5 rounded-xl bg-stone-900 text-white text-xs font-semibold hover:bg-rose-950 transition flex items-center gap-1.5 shadow shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Module</span>
          </button>
          <button
            onClick={handleDeleteProgramme}
            className="px-3.5 py-2.5 rounded-xl border border-rose-200 bg-rose-50 text-rose-800 text-xs font-semibold hover:bg-rose-100 hover:text-rose-950 transition flex items-center gap-1.5 shadow-sm shrink-0"
            title="Delete this programme"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Delete Programme</span>
          </button>
        </div>
      </div>

      {/* Global Notification Banner */}
      {bookNotification && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center gap-2.5 shadow-sm animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span className="font-medium">{bookNotification}</span>
        </div>
      )}

      {/* ========================================================================= */}
      {/* PROGRAMME DISPLAY IMAGE SECTION                                           */}
      {/* ========================================================================= */}
      <form
        onSubmit={handleSaveProgrammeImage}
        className="bg-white rounded-3xl border border-stone-200 shadow-sm p-6 sm:p-8 space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-4">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-800 shrink-0 shadow-sm">
              <ImageIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif text-lg sm:text-xl font-semibold text-stone-900">
                Programme Display Image
              </h3>
              <p className="text-xs text-stone-600 mt-0.5 max-w-2xl">
                Upload a new cover photo or paste an image URL. Updating this image automatically syncs the programme card across the <strong className="text-stone-900">homepage, services catalog, checkout, and member dashboard</strong>.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-6 items-start">
          {/* Preview */}
          <div
            onClick={() => progImageInputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            onDrop={(e) => {
              e.preventDefault();
              e.stopPropagation();
              const dropped = e.dataTransfer.files?.[0];
              if (dropped) handleProgrammeImageUpload(dropped);
            }}
            className="w-full sm:w-56 h-36 rounded-2xl overflow-hidden bg-stone-100 border border-stone-200 shrink-0 relative group cursor-pointer flex items-center justify-center"
            title="Click or drag & drop to upload a new programme image"
          >
            {programmeImageUrl ? (
              <img
                src={programmeImageUrl}
                alt={programme.title}
                className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
              />
            ) : (
              <ImageIcon className="w-8 h-8 text-stone-400" />
            )}
            <div className="absolute inset-0 bg-stone-950/0 group-hover:bg-stone-950/40 transition flex items-center justify-center">
              <span className="opacity-0 group-hover:opacity-100 transition text-white text-xs font-semibold flex items-center gap-1.5 bg-stone-900/75 px-3 py-1.5 rounded-full">
                <UploadCloud className="w-3.5 h-3.5" />
                Replace
              </span>
            </div>
          </div>

          {/* Upload & URL Controls */}
          <div className="flex-1 w-full space-y-4 text-xs">
            <div className="flex flex-wrap items-center gap-3">
              <input
                ref={progImageInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
                className="hidden"
                disabled={isUploadingProgImage}
                onChange={(e) => {
                  const selected = e.target.files?.[0];
                  if (selected) handleProgrammeImageUpload(selected);
                  e.target.value = '';
                }}
              />
              <button
                type="button"
                onClick={() => progImageInputRef.current?.click()}
                disabled={isUploadingProgImage}
                className="px-4 py-2.5 rounded-xl bg-rose-950 text-white hover:bg-rose-900 text-xs font-semibold flex items-center gap-1.5 transition shadow disabled:opacity-50"
              >
                {isUploadingProgImage ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Uploading &amp; Saving...</span>
                  </>
                ) : (
                  <>
                    <UploadCloud className="w-3.5 h-3.5" />
                    <span>Upload New Image</span>
                  </>
                )}
              </button>
              <span className="text-[11px] text-stone-500">
                PNG, JPG, WebP, GIF, or AVIF up to 10 MB (or drag onto preview)
              </span>
            </div>

            <div className="space-y-1.5">
              <label className="font-semibold text-stone-700 block">
                Or paste direct image URL
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="url"
                  value={programmeImageUrl}
                  onChange={(e) => setProgrammeImageUrl(e.target.value)}
                  placeholder="https://..."
                  className="flex-1 px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white font-mono text-xs focus:outline-none focus:ring-2 focus:ring-rose-900"
                />
                <button
                  type="submit"
                  disabled={isSavingProgImage || isUploadingProgImage}
                  className="px-5 py-2.5 rounded-xl bg-stone-900 text-white hover:bg-rose-950 text-xs font-semibold flex items-center justify-center gap-1.5 transition shadow shrink-0 disabled:opacity-50"
                >
                  {isSavingProgImage ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-3.5 h-3.5" />
                      <span>Save Image</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </form>

      {/* ========================================================================= */}
      {/* EXCLUSIVE PROGRAMME BOOK / WORKBOOK UPLOAD SECTION                         */}
      {/* ========================================================================= */}
      <div className="bg-white rounded-3xl border border-stone-200 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-100 pb-5">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-950 shrink-0 shadow-sm">
              <BookOpen className="w-6 h-6 text-rose-800" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-serif text-lg sm:text-xl font-semibold text-stone-900">
                  Accompanying Programme Book & Digital Workbook
                </h3>
                {programme.book ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-100 text-emerald-800">
                    <CheckCircle2 className="w-3 h-3" /> Attached & Gated
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-amber-100 text-amber-800">
                    <AlertCircle className="w-3 h-3" /> No Book Attached
                  </span>
                )}
              </div>
              <p className="text-xs text-stone-600 mt-0.5 max-w-2xl">
                Upload an official workbook or reading companion for this programme. In accordance with platform access rules, this asset is <strong className="text-stone-900">strictly locked and accessible only after the customer purchases this service</strong>.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {programme.book && !isEditingBook && (
              <button
                type="button"
                onClick={() => setIsEditingBook(true)}
                className="px-4 py-2 rounded-xl bg-stone-100 text-stone-700 hover:bg-stone-200 text-xs font-semibold flex items-center gap-1.5 transition"
              >
                <Edit2 className="w-3.5 h-3.5" /> Edit Book Details
              </button>
            )}
            {!programme.book && !isEditingBook && (
              <button
                type="button"
                onClick={() => setIsEditingBook(true)}
                className="px-4 py-2 rounded-xl bg-rose-950 text-white hover:bg-rose-900 text-xs font-semibold flex items-center gap-1.5 transition shadow"
              >
                <UploadCloud className="w-3.5 h-3.5" /> Upload Programme Book
              </button>
            )}
          </div>
        </div>

        {/* Current Book Display / Live Preview */}
        {programme.book && !isEditingBook && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 bg-stone-50/70 p-5 rounded-2xl border border-stone-200/80 items-center">
            {/* Book Cover Visual */}
            <div className="md:col-span-3 flex justify-center">
              <div className="relative w-36 sm:w-40 aspect-[3/4] rounded-xl overflow-hidden shadow-md border-2 border-white group">
                <img
                  src={programme.book.cover_image_url || 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=800'}
                  alt={programme.book.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-stone-950/70 via-transparent to-transparent flex flex-col justify-end p-2.5 text-white">
                  <span className="text-[9px] font-bold uppercase tracking-widest text-amber-200">
                    {programme.book.file_type || 'PDF'}
                  </span>
                  <span className="text-[10px] font-semibold truncate">
                    {programme.book.page_count} Pages
                  </span>
                </div>
              </div>
            </div>

            {/* Book Details */}
            <div className="md:col-span-6 space-y-2 text-xs">
              <div className="flex items-center gap-2 text-rose-900">
                <Award className="w-3.5 h-3.5" />
                <span className="text-[10px] font-bold uppercase tracking-wider">
                  Official Included Companion
                </span>
              </div>
              <h4 className="font-serif text-lg font-semibold text-stone-900">
                {programme.book.title}
              </h4>
              <p className="text-[11px] text-stone-500 font-medium">
                By {programme.book.author || 'Lead Coach Zipporah Karanja'}
              </p>
              <p className="text-stone-600 leading-relaxed line-clamp-3">
                {programme.book.description}
              </p>

              <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] text-stone-500 font-mono">
                <span className="bg-white px-2.5 py-1 rounded-lg border border-stone-200 flex items-center gap-1">
                  <FileText className="w-3 h-3 text-stone-400" />
                  {programme.book.file_name}
                </span>
                <span className="bg-white px-2.5 py-1 rounded-lg border border-stone-200">
                  {programme.book.file_size}
                </span>
                <span className="bg-white px-2.5 py-1 rounded-lg border border-stone-200">
                  {programme.book.page_count} Pages
                </span>
              </div>
            </div>

            {/* Admin Actions & Security Enforcement Info */}
            <div className="md:col-span-3 flex flex-col gap-2.5 text-xs justify-center border-t md:border-t-0 md:border-l border-stone-200 md:pl-6 pt-4 md:pt-0">
              <div className="bg-white p-3 rounded-xl border border-stone-200/80 space-y-1">
                <div className="flex items-center gap-1 text-[11px] font-semibold text-rose-950">
                  <Lock className="w-3.5 h-3.5 text-rose-800" />
                  <span>Access Control Rule</span>
                </div>
                <p className="text-[10px] text-stone-500 leading-normal">
                  Protected via <code className="bg-stone-100 px-1 py-0.5 rounded">/api/programmes/[id]/book</code>. Unauthenticated users receive HTTP 403.
                </p>
              </div>

              <a
                href={bookFileUrl || `/api/programmes/${programme.id}/book?download=1`}
                target="_blank"
                rel="noreferrer"
                className="w-full px-3 py-2 rounded-xl bg-stone-900 text-amber-50 hover:bg-rose-950 transition flex items-center justify-center gap-1.5 font-semibold text-[11px] shadow-sm text-center"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Preview / Download Book</span>
              </a>

              {programme.book.selar_product_url && (
                <a
                  href={programme.book.selar_product_url}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full px-3 py-1.5 rounded-xl border border-rose-200 bg-white text-rose-950 hover:bg-rose-50 transition text-[11px] font-medium flex items-center justify-center gap-1.5 shadow-sm text-center"
                >
                  <ExternalLink className="w-3 h-3 text-rose-700" />
                  <span>View Selar Product Page ↗</span>
                </a>
              )}

              <button
                type="button"
                onClick={handleRemoveBook}
                className="w-full px-3 py-1.5 rounded-xl border border-rose-200 text-rose-800 hover:bg-rose-50 transition text-[11px] font-medium flex items-center justify-center gap-1"
              >
                <Trash2 className="w-3 h-3" />
                <span>Remove Book</span>
              </button>
            </div>
          </div>
        )}

        {/* Book Upload & Edit Form Modal / Card */}
        {isEditingBook && (
          <form onSubmit={handleSaveBook} className="p-6 rounded-2xl bg-rose-50/50 border border-rose-200/80 space-y-5">
            <div className="flex items-center justify-between border-b border-rose-200/60 pb-3">
              <div className="space-y-0.5">
                <h4 className="font-serif text-base font-semibold text-stone-900">
                  {programme.book ? 'Edit Accompanying Book Details' : 'Upload Accompanying Programme Book'}
                </h4>
                <p className="text-[11px] text-stone-600">
                  Supported formats: PDF, EPUB, or document file. This file will unlock automatically when a member completes payment.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsEditingBook(false)}
                className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-rose-100/50"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Dropzone Upload */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-stone-800">
                Book / Workbook File (PDF or EPUB)
              </label>
              <div
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (e.dataTransfer.files?.[0]) {
                    handleFileUpload(e.dataTransfer.files[0]);
                  }
                }}
                className="border-2 border-dashed border-rose-300 hover:border-rose-500 bg-white p-6 rounded-2xl text-center cursor-pointer transition hover:bg-rose-50/50 flex flex-col items-center justify-center gap-2 group"
              >
                <div className="w-12 h-12 rounded-full bg-rose-100 flex items-center justify-center text-rose-900 group-hover:scale-110 transition">
                  <UploadCloud className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-stone-900">
                    Click to browse or drag & drop the book file here
                  </p>
                  <p className="text-[10px] text-stone-500 mt-0.5">
                    Recommended: PDF or EPUB document up to 50MB
                  </p>
                </div>
                {bookFileName && (
                  <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-semibold">
                    <FileCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Selected: {bookFileName} ({bookFileSize})</span>
                  </div>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.epub,.docx"
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files?.[0]) {
                      handleFileUpload(e.target.files[0]);
                    }
                  }}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="space-y-1.5 sm:col-span-2">
                <label className="font-semibold text-stone-700">Book Title</label>
                <input
                  type="text"
                  required
                  value={bookTitle}
                  onChange={(e) => setBookTitle(e.target.value)}
                  placeholder="e.g. Becoming Her: The Sacred Companion Workbook & Reflective Manifesto"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white focus:outline-none focus:ring-2 focus:ring-rose-900"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold text-stone-700">Author / Coach</label>
                <input
                  type="text"
                  required
                  value={bookAuthor}
                  onChange={(e) => setBookAuthor(e.target.value)}
                  placeholder="e.g. Lead Coach Zipporah Karanja"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white focus:outline-none focus:ring-2 focus:ring-rose-900"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold text-stone-700">Estimated Page Count</label>
                <input
                  type="number"
                  min="1"
                  value={bookPageCount}
                  onChange={(e) => setBookPageCount(parseInt(e.target.value) || 1)}
                  placeholder="e.g. 142"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white focus:outline-none focus:ring-2 focus:ring-rose-900"
                />
              </div>

              <div className="space-y-2 sm:col-span-2">
                <label className="font-semibold text-stone-700 block">Book Cover Image</label>
                <div className="flex flex-col sm:flex-row gap-4 items-start bg-white p-3.5 rounded-2xl border border-stone-200">
                  <div className="w-20 aspect-[3/4] rounded-xl overflow-hidden bg-stone-100 border border-stone-200 shrink-0 flex items-center justify-center">
                    {bookCoverUrl ? (
                      <img
                        src={bookCoverUrl}
                        alt={bookTitle || 'Book cover preview'}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <ImageIcon className="w-6 h-6 text-stone-400" />
                    )}
                  </div>
                  <div className="flex-1 w-full space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        ref={bookCoverInputRef}
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
                        className="hidden"
                        disabled={isUploadingBookCover}
                        onChange={(e) => {
                          const selected = e.target.files?.[0];
                          if (selected) handleBookCoverUpload(selected);
                          e.target.value = '';
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => bookCoverInputRef.current?.click()}
                        disabled={isUploadingBookCover}
                        className="px-3.5 py-2 rounded-xl bg-rose-950 text-white hover:bg-rose-900 text-xs font-semibold flex items-center gap-1.5 transition disabled:opacity-50"
                      >
                        {isUploadingBookCover ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            <span>Uploading Cover...</span>
                          </>
                        ) : (
                          <>
                            <UploadCloud className="w-3.5 h-3.5" />
                            <span>Upload Cover Image</span>
                          </>
                        )}
                      </button>
                      <span className="text-[10px] text-stone-500">PNG, JPG, WebP up to 10 MB</span>
                    </div>
                    <input
                      type="url"
                      value={bookCoverUrl}
                      onChange={(e) => setBookCoverUrl(e.target.value)}
                      placeholder="https://images.unsplash.com/..."
                      className="w-full px-3.5 py-2 rounded-xl border border-stone-300 bg-white font-mono text-xs focus:outline-none focus:ring-2 focus:ring-rose-900"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <label className="font-semibold text-stone-700">Book Description & Key Takeaways</label>
                <textarea
                  rows={3}
                  value={bookDescription}
                  onChange={(e) => setBookDescription(e.target.value)}
                  placeholder="Describe the exercises, reflection prompts, and weekly frameworks included in this workbook..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white focus:outline-none focus:ring-2 focus:ring-rose-900"
                />
              </div>

              {/* Selar Product Configuration for Standalone Workbook */}
              <div className="sm:col-span-2 p-4 bg-white/90 rounded-2xl border border-rose-200/90 space-y-3">
                <div className="flex items-center justify-between">
                  <h5 className="font-serif font-semibold text-rose-950 text-xs">
                    Selar E-Commerce Product Configuration (Workbook / Digital Product)
                  </h5>
                  <span className="text-[10px] font-medium text-rose-800 bg-rose-100/80 px-2 py-0.5 rounded-full">
                    Selar Product Link
                  </span>
                </div>
                <p className="text-[11px] text-stone-600">
                  Enter the dedicated Selar product link for customers purchasing this standalone workbook.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-medium text-stone-700 text-xs">Selar Product ID</label>
                    <input
                      type="text"
                      value={bookSelarProductId}
                      onChange={(e) => {
                        const val = e.target.value.trim();
                        setBookSelarProductId(val);
                        if (val && (!bookSelarProductUrl || bookSelarProductUrl.includes('v09683c927'))) {
                          setBookSelarProductUrl(`https://selar.com/${val}`);
                        }
                      }}
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 font-mono text-xs bg-white focus:outline-none focus:ring-2 focus:ring-rose-900"
                      placeholder="e.g. 19145490qv"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-medium text-stone-700 text-xs">Selar Product Checkout URL</label>
                    <input
                      type="url"
                      value={bookSelarProductUrl}
                      onChange={(e) => {
                        const val = e.target.value;
                        setBookSelarProductUrl(val);
                        try {
                          const clean = val.trim().split('?')[0].replace(/\/$/, '');
                          const id = clean.split('/').pop();
                          if (id && id.length > 2 && !id.startsWith('http')) {
                            setBookSelarProductId(id);
                          }
                        } catch (_) {}
                      }}
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 font-mono text-xs bg-white focus:outline-none focus:ring-2 focus:ring-rose-900"
                      placeholder="https://selar.com/19145490qv"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-rose-200/60">
              <button
                type="button"
                onClick={() => setIsEditingBook(false)}
                className="px-4 py-2 rounded-xl text-stone-600 hover:bg-stone-200/60 text-xs font-semibold transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-rose-950 text-white text-xs font-semibold hover:bg-rose-900 transition flex items-center gap-1.5 shadow"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Book Details & Enable Lock</span>
              </button>
            </div>
          </form>
        )}
      </div>

      {/* ========================================================================= */}
      {/* MODULE & CURRICULUM ARCHITECT                                             */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Module Navigator */}
        <div className="lg:col-span-4 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-base font-semibold text-stone-900 flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-stone-500" />
              <span>Programme Modules</span>
            </h3>
            <span className="text-xs text-stone-500">
              {(programme.modules || []).length} Stages
            </span>
          </div>

          <div className="space-y-2">
            {(programme.modules || []).map((mod, idx) => {
              const isSelected = mod.id === selectedModule?.id;
              return (
                <div
                  key={mod.id}
                  onClick={() => setSelectedModuleId(mod.id)}
                  className={`group relative w-full text-left p-4 rounded-2xl border transition flex flex-col gap-1 cursor-pointer ${
                    isSelected
                      ? 'bg-rose-50 border-rose-300 text-rose-950 shadow-sm'
                      : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-rose-800">
                      Module {idx + 1}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] text-stone-500">
                        {mod.lessons?.length || 0} Lessons • {mod.reflection_questions?.length || 0} Questions
                      </span>
                      <button
                        type="button"
                        onClick={(e) => handleDeleteModule(mod.id, mod.title, e)}
                        className="p-1 rounded text-stone-400 hover:text-rose-700 hover:bg-rose-100 transition opacity-80 group-hover:opacity-100"
                        title={`Delete ${mod.title}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <h4 className="font-serif font-semibold text-sm text-stone-900 pr-6">{mod.title}</h4>
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected Module Editor */}
        <div className="lg:col-span-8 space-y-6">
          {selectedModule && (
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-stone-200 shadow-sm space-y-6">
              <div className="border-b border-stone-100 pb-4 space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1 flex-1">
                    <span className="text-xs text-rose-800 font-semibold uppercase tracking-widest">
                      Editing Module Content
                    </span>
                    {!isEditingModuleMeta ? (
                      <>
                        <h2 className="font-serif text-2xl font-semibold text-stone-900">
                          {selectedModule.title}
                        </h2>
                        <p className="text-xs text-stone-600">{selectedModule.description}</p>
                      </>
                    ) : (
                      <form onSubmit={saveModuleMeta} className="space-y-3 pt-2">
                        <div>
                          <label className="text-[11px] font-semibold text-stone-700 block mb-1">Module Title</label>
                          <input
                            type="text"
                            required
                            value={moduleTitleEdit}
                            onChange={(e) => setModuleTitleEdit(e.target.value)}
                            className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs focus:ring-1 focus:ring-rose-900"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-semibold text-stone-700 block mb-1">Module Transformation Description</label>
                          <textarea
                            rows={2}
                            value={moduleDescEdit}
                            onChange={(e) => setModuleDescEdit(e.target.value)}
                            className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs focus:ring-1 focus:ring-rose-900"
                          />
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="submit"
                            className="px-3.5 py-1.5 rounded-lg bg-stone-900 text-white text-xs font-semibold hover:bg-rose-950 transition"
                          >
                            Save Changes
                          </button>
                          <button
                            type="button"
                            onClick={() => setIsEditingModuleMeta(false)}
                            className="px-3 py-1.5 rounded-lg border border-stone-200 text-stone-600 text-xs font-medium hover:bg-stone-50"
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    )}
                  </div>

                  {!isEditingModuleMeta && (
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={startEditModuleMeta}
                        className="px-3 py-1.5 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 text-stone-700 text-xs font-medium flex items-center gap-1 shadow-sm"
                      >
                        <Edit2 className="w-3.5 h-3.5 text-stone-500" />
                        <span>Edit Details</span>
                      </button>
                      <button
                        type="button"
                        onClick={(e) => handleDeleteModule(selectedModule.id, selectedModule.title, e)}
                        className="px-3 py-1.5 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-800 text-xs font-medium flex items-center gap-1 shadow-sm transition"
                        title="Delete this entire module"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-rose-700" />
                        <span>Delete Module</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Lessons list in module */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-serif text-sm font-semibold text-stone-900">Lessons in this Module</h4>
                  <button
                    type="button"
                    onClick={() => setIsCreatingLesson(true)}
                    className="px-3 py-1.5 rounded-lg bg-stone-900 hover:bg-rose-950 text-white text-xs font-semibold flex items-center gap-1 shadow-sm transition"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Lesson</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {(selectedModule.lessons || []).length === 0 ? (
                    <div className="p-4 rounded-xl bg-stone-50 border border-dashed border-stone-200 text-stone-400 text-xs text-center">
                      No lessons in this module yet. Click &quot;Add Lesson&quot; to create one.
                    </div>
                  ) : (
                    (selectedModule.lessons || []).map((lesson) => (
                      <div
                        key={lesson.id}
                        className="p-4 rounded-xl bg-stone-50 border border-stone-200 flex items-center justify-between text-xs"
                      >
                        <div className="space-y-0.5">
                          <h5 className="font-semibold text-stone-900">{lesson.title}</h5>
                          <p className="text-stone-500 text-[11px]">{lesson.duration}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => startEditLesson(lesson)}
                            className="px-3 py-1.5 rounded-lg bg-white border border-stone-200 text-stone-700 hover:text-stone-950 text-xs flex items-center gap-1 shadow-sm"
                          >
                            <Edit2 className="w-3.5 h-3.5" /> Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteLesson(lesson.id, lesson.title)}
                            className="p-1.5 rounded-lg border border-stone-200 bg-white text-stone-400 hover:text-rose-700 hover:border-rose-200 hover:bg-rose-50 text-xs flex items-center gap-1 shadow-sm transition"
                            title="Delete Lesson"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Reflection Questions */}
              <div className="space-y-3 pt-4 border-t border-stone-100">
                <div className="flex items-center justify-between">
                  <h4 className="font-serif text-sm font-semibold text-stone-900">
                    Guided Reflection Questions
                  </h4>
                  <span className="text-xs text-stone-500">
                    {(selectedModule.reflection_questions || []).length} Inquiries
                  </span>
                </div>
                <div className="space-y-2">
                  {(selectedModule.reflection_questions || []).length === 0 ? (
                    <div className="p-4 rounded-xl bg-stone-50 border border-dashed border-stone-200 text-stone-400 text-xs text-center">
                      No reflection questions added to this module yet.
                    </div>
                  ) : (
                    (selectedModule.reflection_questions || []).map((q, qIdx) => (
                      <div
                        key={q.id}
                        className="p-3.5 rounded-xl bg-stone-50 border border-stone-200 text-xs flex items-start justify-between gap-2"
                      >
                        <div className="flex items-start gap-2">
                          <span className="font-bold text-rose-900">{qIdx + 1}.</span>
                          <p className="text-stone-700 font-medium leading-relaxed">{q.question}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteQuestion(q.id)}
                          className="p-1 text-stone-400 hover:text-rose-700 transition shrink-0"
                          title="Delete reflection question"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))
                  )}
                </div>

                <div className="flex gap-2 pt-2">
                  <input
                    type="text"
                    placeholder="Add another deep reflection inquiry prompt..."
                    value={newQuestionText}
                    onChange={(e) => setNewQuestionText(e.target.value)}
                    className="flex-1 px-3.5 py-2 rounded-xl border border-stone-300 text-xs focus:outline-none focus:ring-1 focus:ring-rose-900"
                  />
                  <button
                    type="button"
                    onClick={handleAddReflectionQuestion}
                    className="px-4 py-2 rounded-xl bg-stone-900 text-white text-xs font-semibold hover:bg-rose-950 transition"
                  >
                    Add Question
                  </button>
                </div>
              </div>

              {/* Module Documents & Materials */}
              <div className="space-y-4 pt-6 border-t border-stone-100">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-serif text-base font-semibold text-stone-900">
                      Module Documents & Supplementary Materials
                    </h4>
                    <p className="text-xs text-stone-500">
                      Upload several documents (PDF worksheets, templates, exercise guides) accessible by clients enrolled in this module.
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-stone-600 bg-stone-100 px-2.5 py-1 rounded-full">
                    {(selectedModule.documents || []).length} Document(s)
                  </span>
                </div>

                {docUploadNotification && (
                  <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-900 font-medium">
                    {docUploadNotification}
                  </div>
                )}

                {/* Uploaded Documents List */}
                {(selectedModule.documents || []).length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {(selectedModule.documents || []).map((doc) => (
                      <div
                        key={doc.id}
                        className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200 flex flex-col justify-between gap-3 text-xs"
                      >
                        <div className="space-y-1">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="w-7 h-7 rounded-lg bg-rose-100 text-rose-900 flex items-center justify-center font-bold text-[10px] shrink-0">
                                {doc.file_type || 'PDF'}
                              </span>
                              <h5 className="font-semibold text-stone-900 line-clamp-1">{doc.title}</h5>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleRemoveModuleDoc(doc.id)}
                              className="text-stone-400 hover:text-rose-700 p-1 transition"
                              title="Delete document"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          {doc.description && (
                            <p className="text-[11px] text-stone-500 line-clamp-2">{doc.description}</p>
                          )}
                          <p className="text-[10px] text-stone-400 font-mono">
                            {doc.file_name} {doc.file_size ? `• ${doc.file_size}` : ''}
                          </p>
                        </div>

                        <div className="pt-2 border-t border-stone-200/60 flex items-center justify-between">
                          <a
                            href={doc.file_url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] text-rose-900 font-semibold hover:underline"
                          >
                            <ExternalLink className="w-3 h-3" />
                            <span>Preview / Download</span>
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-stone-50/70 border border-dashed border-stone-200 text-center text-xs text-stone-400">
                    No supplementary documents attached to this module yet. Upload documents below.
                  </div>
                )}

                {/* Upload Form */}
                <div className="p-4 rounded-2xl bg-stone-50/90 border border-stone-200 space-y-3">
                  <span className="text-xs font-semibold text-stone-800 block">
                    Upload & Attach New Document to {selectedModule.title}
                  </span>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="text-[11px] font-medium text-stone-600 block mb-1">Document Title</label>
                      <input
                        type="text"
                        placeholder="e.g. Module Reflection & Integration Worksheet"
                        value={docTitle}
                        onChange={(e) => setDocTitle(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs focus:ring-1 focus:ring-rose-900"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-medium text-stone-600 block mb-1">Description (Optional)</label>
                      <input
                        type="text"
                        placeholder="e.g. Printable template for exercise 2"
                        value={docDescription}
                        onChange={(e) => setDocDescription(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs focus:ring-1 focus:ring-rose-900"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-3 pt-1">
                    <input
                      type="file"
                      ref={docFileInputRef}
                      onChange={handleModuleDocUpload}
                      disabled={isUploadingDoc}
                      className="hidden"
                      id={`module-doc-upload-${selectedModule.id}`}
                      accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.zip"
                    />
                    <label
                      htmlFor={`module-doc-upload-${selectedModule.id}`}
                      className={`cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold shadow-sm transition ${
                        isUploadingDoc
                          ? 'bg-stone-400 text-white cursor-not-allowed'
                          : 'bg-stone-900 text-white hover:bg-rose-950'
                      }`}
                    >
                      <UploadCloud className="w-3.5 h-3.5" />
                      <span>{isUploadingDoc ? 'Uploading Document...' : 'Select File & Attach to Module'}</span>
                    </label>
                    <span className="text-[11px] text-stone-400">PDF, Word, Excel, or Zip</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Lesson Edit Modal */}
      {isEditingLesson && (
        <div className="fixed inset-0 z-50 bg-stone-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white max-w-xl w-full rounded-3xl p-8 border border-stone-200 shadow-2xl space-y-5">
            <h3 className="font-serif text-xl font-semibold text-stone-900">Edit Lesson Content</h3>
            <form onSubmit={saveLesson} className="space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="font-medium text-stone-700">Lesson Title</label>
                <input
                  type="text"
                  required
                  value={lessonTitle}
                  onChange={(e) => setLessonTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-medium text-stone-700">Duration Description</label>
                <input
                  type="text"
                  value={lessonDuration}
                  onChange={(e) => setLessonDuration(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-medium text-stone-700">Lesson Text & Wisdom</label>
                <textarea
                  rows={6}
                  required
                  value={lessonContent}
                  onChange={(e) => setLessonContent(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setIsEditingLesson(null)}
                  className="px-4 py-2 rounded-xl text-stone-600 hover:bg-stone-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-stone-900 text-white font-semibold hover:bg-rose-950 shadow"
                >
                  Save Lesson
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Lesson Create Modal */}
      {isCreatingLesson && (
        <div className="fixed inset-0 z-50 bg-stone-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white max-w-xl w-full rounded-3xl p-8 border border-stone-200 shadow-2xl space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-serif text-xl font-semibold text-stone-900">Add New Lesson</h3>
                <p className="text-xs text-stone-500">Adding to {selectedModule?.title}</p>
              </div>
              <button
                type="button"
                onClick={() => setIsCreatingLesson(false)}
                className="p-1 rounded-lg text-stone-400 hover:text-stone-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateLesson} className="space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="font-medium text-stone-700">Lesson Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Navigating Somatic Stillness & Boundaries"
                  value={newLessonTitle}
                  onChange={(e) => setNewLessonTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 focus:ring-1 focus:ring-rose-900"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-medium text-stone-700">Estimated Duration</label>
                <input
                  type="text"
                  placeholder="e.g. 20 mins"
                  value={newLessonDuration}
                  onChange={(e) => setNewLessonDuration(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 focus:ring-1 focus:ring-rose-900"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-medium text-stone-700">Brief Overview / Description</label>
                <input
                  type="text"
                  placeholder="e.g. Foundation inquiry into nervous system grounding."
                  value={newLessonDescription}
                  onChange={(e) => setNewLessonDescription(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 focus:ring-1 focus:ring-rose-900"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-medium text-stone-700">Lesson Content, Wisdom & Frameworks</label>
                <textarea
                  rows={6}
                  required
                  placeholder="Write the deep lesson content, guidance steps, somatic practices, and reflective context..."
                  value={newLessonContent}
                  onChange={(e) => setNewLessonContent(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 focus:ring-1 focus:ring-rose-900"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setIsCreatingLesson(false)}
                  className="px-4 py-2 rounded-xl text-stone-600 hover:bg-stone-100 font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-stone-900 text-white font-semibold hover:bg-rose-950 shadow transition"
                >
                  Create & Add Lesson
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
