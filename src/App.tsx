const [activeEgeTab, setActiveEgeTab] = useState<EgeCategoryTab>(() => {
  try {
    const saved = localStorage.getItem('mogni_kim_ege_tab');
    const allowed: EgeCategoryTab[] = [
      'all',
      'speech_culture',
      'orthography',
      'punctuation',
      'text_work',
    ];
    if (saved && allowed.includes(saved as EgeCategoryTab)) {
      return saved as EgeCategoryTab;
    }
  } catch {
    // ignore storage read errors
  }
  return 'all';
});
