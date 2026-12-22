/**
 * Instant offline phrase dictionary & pattern translator for all 16 supported languages.
 * Used alongside React i18n keys so every screen, modal, badge, chart, and auth/admin page
 * translates instantaneously in 0ms without network latency.
 */

const EXACT_PHRASES = {
  // Statuses & Quick-move
  'Cần làm': {
    en: 'To Do', ja: '未着手', ko: '할 일', zh: '待办', fr: 'À faire', de: 'Zu erledigen', es: 'Por hacer',
    pt: 'A fazer', it: 'Da fare', ru: 'К выполнению', th: 'ต้องทำ', id: 'Harus dilakukan', hi: 'करना है', ar: 'قيد الانتظار', nl: 'Te doen',
  },
  'Đang làm': {
    en: 'In Progress', ja: '進行中', ko: '진행 중', zh: '进行中', fr: 'En cours', de: 'In Arbeit', es: 'En progreso',
    pt: 'Em andamento', it: 'In corso', ru: 'В работе', th: 'กำลังทำ', id: 'Sedang berjalan', hi: 'प्रगति पर', ar: 'قيد التنفيذ', nl: 'Bezig',
  },
  'Hoàn thành': {
    en: 'Done', ja: '完了', ko: '완료', zh: '已完成', fr: 'Terminé', de: 'Erledigt', es: 'Completado',
    pt: 'Concluído', it: 'Completato', ru: 'Готово', th: 'เสร็จสิ้น', id: 'Selesai', hi: 'पूर्ण', ar: 'مكتمل', nl: 'Voltooid',
  },
  'Đã hủy': {
    en: 'Cancelled', ja: 'キャンセル', ko: '취소됨', zh: '已取消', fr: 'Annulé', de: 'Abgebrochen', es: 'Cancelado',
    pt: 'Cancelado', it: 'Annullato', ru: 'Отменено', th: 'ยกเลิกแล้ว', id: 'Dibatalkan', hi: 'रद्द', ar: 'ملغى', nl: 'Geannuleerd',
  },
  'To Do': {
    vi: 'Cần làm', ja: '未着手', ko: '할 일', zh: '待办', fr: 'À faire', de: 'Zu erledigen', es: 'Por hacer',
    pt: 'A fazer', it: 'Da fare', ru: 'К выполнению', th: 'ต้องทำ', id: 'Harus dilakukan', hi: 'करना है', ar: 'قيد الانتظار', nl: 'Te doen',
  },
  'In Progress': {
    vi: 'Đang làm', ja: '進行中', ko: '진행 중', zh: '进行中', fr: 'En cours', de: 'In Arbeit', es: 'En progreso',
    pt: 'Em andamento', it: 'In corso', ru: 'В работе', th: 'กำลังทำ', id: 'Sedang berjalan', hi: 'प्रगति पर', ar: 'قيد التنفيذ', nl: 'Bezig',
  },
  'Done': {
    vi: 'Hoàn thành', ja: '完了', ko: '완료', zh: '已完成', fr: 'Terminé', de: 'Erledigt', es: 'Completado',
    pt: 'Concluído', it: 'Completato', ru: 'Готово', th: 'เสร็จสิ้น', id: 'Selesai', hi: 'पूर्ण', ar: 'مكتمل', nl: 'Voltooid',
  },
  'Cancelled': {
    vi: 'Đã hủy', ja: 'キャンセル', ko: '취소됨', zh: '已取消', fr: 'Annulé', de: 'Abgebrochen', es: 'Cancelado',
    pt: 'Cancelado', it: 'Annullato', ru: 'Отменено', th: 'ยกเลิกแล้ว', id: 'Dibatalkan', hi: 'रद्द', ar: 'ملغى', nl: 'Geannuleerd',
  },

  // Priorities
  'Thấp': {
    en: 'Low', ja: '低', ko: '낮음', zh: '低', fr: 'Faible', de: 'Niedrig', es: 'Baja',
    pt: 'Baixa', it: 'Bassa', ru: 'Низкий', th: 'ต่ำ', id: 'Rendah', hi: 'कम', ar: 'منخفضة', nl: 'Laag',
  },
  'Trung bình': {
    en: 'Medium', ja: '中', ko: '보통', zh: '中', fr: 'Moyenne', de: 'Mittel', es: 'Media',
    pt: 'Média', it: 'Media', ru: 'Средний', th: 'ปานกลาง', id: 'Sedang', hi: 'मध्यम', ar: 'متوسطة', nl: 'Gemiddeld',
  },
  'Cao': {
    en: 'High', ja: '高', ko: '높음', zh: '高', fr: 'Haute', de: 'Hoch', es: 'Alta',
    pt: 'Alta', it: 'Alta', ru: 'Высокий', th: 'สูง', id: 'Tinggi', hi: 'उच्च', ar: 'عالية', nl: 'Hoog',
  },
  'Khẩn cấp': {
    en: 'Urgent', ja: '緊急', ko: '긴급', zh: '紧急', fr: 'Urgente', de: 'Dringend', es: 'Urgente',
    pt: 'Urgente', it: 'Urgente', ru: 'Срочный', th: 'ด่วนมาก', id: 'Mendesak', hi: 'अत्यावश्यक', ar: 'عاجل', nl: 'Urgent',
  },
  'Trung bình (Medium)': {
    en: 'Medium', ja: '中 (Medium)', ko: '보통 (Medium)', zh: '中 (Medium)', fr: 'Moyenne', de: 'Mittel', es: 'Media',
    pt: 'Média', it: 'Media', ru: 'Средний', th: 'ปานกลาง', id: 'Sedang', hi: 'मध्यम', ar: 'متوسطة', nl: 'Gemiddeld',
  },

  // Common labels & badges
  'Hôm nay': {
    en: 'Today', ja: '今日', ko: '오늘', zh: '今天', fr: "Aujourd'hui", de: 'Heute', es: 'Hoy',
    pt: 'Hoje', it: 'Oggi', ru: 'Сегодня', th: 'วันนี้', id: 'Hari ini', hi: 'आज', ar: 'اليوم', nl: 'Vandaag',
  },
  'Ngày mai': {
    en: 'Tomorrow', ja: '明日', ko: '내일', zh: '明天', fr: 'Demain', de: 'Morgen', es: 'Mañana',
    pt: 'Amanhã', it: 'Domani', ru: 'Завтра', th: 'พรุ่งนี้', id: 'Besok', hi: 'कल', ar: 'غداً', nl: 'Morgen',
  },
  '(Đã chỉnh sửa)': {
    en: '(Edited)', ja: '(編集済み)', ko: '(수정됨)', zh: '(已编辑)', fr: '(Modifié)', de: '(Bearbeitet)', es: '(Editado)',
    pt: '(Editado)', it: '(Modificato)', ru: '(Изменено)', th: '(แก้ไขแล้ว)', id: '(Diedit)', hi: '(संपादित)', ar: '(معدل)', nl: '(Bewerkt)',
  },
  'Ô trống': {
    en: 'Empty slot', ja: '空き枠', ko: '빈 칸', zh: '空位', fr: 'Emplacement vide', de: 'Leeres Feld', es: 'Espacio vacío',
    pt: 'Espaço vazio', it: 'Spazio vuoto', ru: 'Пустая ячейка', th: 'ช่องว่าง', id: 'Slot kosong', hi: 'खाली स्थान', ar: 'خانة فارغة', nl: 'Leeg vak',
  },
  'Không có task': {
    en: 'No tasks', ja: 'タスクなし', ko: '작업 없음', zh: '暂无任务', fr: 'Aucune tâche', de: 'Keine Aufgaben', es: 'Sin tareas',
    pt: 'Sem tarefas', it: 'Nessuna attività', ru: 'Нет задач', th: 'ไม่มีงาน', id: 'Tidak ada tugas', hi: 'कोई कार्य नहीं', ar: 'لا توجد مهام', nl: 'Geen taken',
  },
  'Xác nhận': {
    en: 'Confirm', ja: '確認', ko: '확인', zh: '确认', fr: 'Confirmer', de: 'Bestätigen', es: 'Confirmar',
    pt: 'Confirmar', it: 'Conferma', ru: 'Подтвердить', th: 'ยืนยัน', id: 'Konfirmasi', hi: 'पुष्टि करें', ar: 'تأكيد', nl: 'Bevestigen',
  },
  'Hủy bỏ': {
    en: 'Cancel', ja: 'キャンセル', ko: '취소', zh: '取消', fr: 'Annuler', de: 'Abbrechen', es: 'Cancelar',
    pt: 'Cancelar', it: 'Annulla', ru: 'Отмена', th: 'ยกเลิก', id: 'Batal', hi: 'रद्द करें', ar: 'إلغاء', nl: 'Annuleren',
  },
  'Đóng': {
    en: 'Close', ja: '閉じる', ko: '닫기', zh: '关闭', fr: 'Fermer', de: 'Schließen', es: 'Cerrar',
    pt: 'Fechar', it: 'Chiudi', ru: 'Закрыть', th: 'ปิด', id: 'Tutup', hi: 'बंद करें', ar: 'إغلاق', nl: 'Sluiten',
  },
  'Lưu thay đổi': {
    en: 'Save Changes', ja: '変更を保存', ko: '변경 사항 저장', zh: '保存更改', fr: 'Enregistrer', de: 'Änderungen speichern', es: 'Guardar cambios',
    pt: 'Salvar alterações', it: 'Salva modifiche', ru: 'Сохранить', th: 'บันทึกการเปลี่ยนแปลง', id: 'Simpan perubahan', hi: 'परिवर्तन सहेजें', ar: 'حفظ التغييرات', nl: 'Wijzigingen opslaan',
  },
  '⏳ Đang xử lý...': {
    en: '⏳ Processing...', ja: '⏳ 処理中...', ko: '⏳ 처리 중...', zh: '⏳ 处理中...', fr: '⏳ Traitement...', de: '⏳ Verarbeitung...', es: '⏳ Procesando...',
    pt: '⏳ Processando...', it: '⏳ Elaborazione...', ru: '⏳ Обработка...', th: '⏳ กำลังดำเนินการ...', id: '⏳ Memproses...', hi: '⏳ प्रक्रिया जारी...', ar: '⏳ جارٍ المعالجة...', nl: '⏳ Verwerken...',
  },

  // Notifications Center & Settings Notifications
  'Thông báo': {
    en: 'Notifications', ja: '通知', ko: '알림', zh: '通知', fr: 'Notifications', de: 'Benachrichtigungen', es: 'Notificaciones',
    pt: 'Notificações', it: 'Notifiche', ru: 'Уведомления', th: 'การแจ้งเตือน', id: 'Notifikasi', hi: 'सूचनाएं', ar: 'الإشعارات', nl: 'Meldingen',
  },
  'Tất cả đã đọc': {
    en: 'All caught up', ja: 'すべて既読', ko: '모두 읽음', zh: '全部已读', fr: 'Tout lu', de: 'Alles gelesen', es: 'Todo leído',
    pt: 'Tudo lido', it: 'Tutto letto', ru: 'Всё прочитано', th: 'อ่านทั้งหมดแล้ว', id: 'Semua sudah dibaca', hi: 'सभी पढ़े गए', ar: 'تمت قراءة الكل', nl: 'Alles gelezen',
  },
  'Chưa có thông báo': {
    en: 'No notifications yet', ja: '通知はまだありません', ko: '알림이 없습니다', zh: '暂无通知', fr: 'Aucune notification', de: 'Noch keine Benachrichtigungen', es: 'Sin notificaciones',
    pt: 'Nenhuma notificação', it: 'Nessuna notifica', ru: 'Уведомлений пока нет', th: 'ยังไม่มีการแจ้งเตือน', id: 'Belum ada notifikasi', hi: 'अभी कोई सूचना नहीं', ar: 'لا توجد إشعارات بعد', nl: 'Nog geen meldingen',
  },
  'Nhắc hạn công việc sẽ xuất hiện tại đây.': {
    en: 'Task due reminders will appear here.', ja: 'タスクの期限リマインダーはここに表示されます。', ko: '작업 마감 알림이 여기에 표시됩니다.', zh: '任务截止提醒将显示在这里。',
    fr: 'Les rappels d’échéance apparaîtront ici.', de: 'Fälligkeitserinnerungen erscheinen hier.', es: 'Los recordatorios aparecerán aquí.', pt: 'Os lembretes de prazo aparecerão aqui.',
    it: 'I promemoria delle scadenze appariranno qui.', ru: 'Напоминания о сроках появятся здесь.', th: 'การแจ้งเตือนกำหนดส่งงานจะปรากฏที่นี่', id: 'Pengingat tenggat tugas akan muncul di sini.',
    hi: 'कार्य की अंतिम तिथि के रिमाइंडर यहाँ दिखेंगे।', ar: 'ستظهر تذكيرات مواعيد المهام هنا.', nl: 'Taakherinneringen verschijnen hier.',
  },
  'Nhắc hạn trong 48 giờ trước hạn và một lần khi công việc quá hạn.': {
    en: 'Reminds 48 hours before due date and once when overdue.', ja: '期限の48時間前と期限超過時に1回通知します。', ko: '마감 48시간 전과 기한 초과 시 1회 알립니다.',
    zh: '截止前48小时及逾期时各提醒一次。', fr: 'Rappel 48h avant l’échéance et une fois en retard.', de: 'Erinnert 48 Stunden vor Fälligkeit und einmal bei Überfälligkeit.',
    es: 'Recuerda 48 h antes del vencimiento y una vez si vence.', pt: 'Lembra 48h antes do prazo e uma vez quando atrasar.', it: 'Ricorda 48 ore prima della scadenza e una volta in ritardo.',
    ru: 'Напоминание за 48 ч до срока и один раз при просрочке.', th: 'แจ้งเตือน 48 ชั่วโมงก่อนครบกำหนดและเมื่อเลยกำหนด', id: 'Mengingatkan 48 jam sebelum tenggat dan saat terlambat.',
    hi: 'अंतिम तिथि से 48 घंटे पहले और समय सीमा बीतने पर याद दिलाता है।', ar: 'تذكير قبل الموعد بـ 48 ساعة ومرة عند التأخر.', nl: 'Herinnert 48 uur voor deadline en eenmaal bij achterstand.',
  },
  'Cảnh báo hạn chót (Deadline 24h)': {
    en: 'Deadline alerts (24h before due)', ja: '期限アラート (24時間前)', ko: '마감 알림 (24시간 전)', zh: '截止提醒（提前24小时）',
    fr: 'Alertes d’échéance (24h)', de: 'Frist-Warnungen (24 Std.)', es: 'Alertas de vencimiento (24h)', pt: 'Alertas de prazo (24h)',
    it: 'Avvisi di scadenza (24h)', ru: 'Предупреждение о сроке (за 24 ч)', th: 'แจ้งเตือนกำหนดส่ง (24 ชม.)', id: 'Peringatan tenggat (24 jam)',
    hi: 'अंतिम तिथि अलर्ट (24 घंटे)', ar: 'تنبيهات الموعد النهائي (24 ساعة)', nl: 'Deadline-waarschuwingen (24u)',
  },
  'Tự động cảnh báo trong ứng dụng khi có công việc sắp đến hạn trong vòng 24 giờ tới': {
    en: 'Automatically alert inside the app when a task is due within 24 hours',
    ja: '24時間以内に期限を迎えるタスクをアプリ内で自動通知します',
    ko: '24시간 이내 마감 예정인 작업을 앱 내에서 자동 알림',
    zh: '当任务将在24小时内到期时自动在应用内提醒',
    fr: 'Alerte automatiquement dans l’app lorsqu’une tâche arrive à échéance sous 24h',
    de: 'Benachrichtigt automatisch in der App bei Aufgaben mit Frist innerhalb von 24 Stunden',
    es: 'Alerta automáticamente en la app cuando una tarea vence en las próximas 24 horas',
    pt: 'Alerta automaticamente no app quando uma tarefa vence nas próximas 24 horas',
    it: 'Avvisa automaticamente nell’app per attività in scadenza entro 24 ore',
    ru: 'Автоматически предупреждать в приложении о задачах со сроком менее 24 часов',
    th: 'แจ้งเตือนในแอปอัตโนมัติเมื่อมีงานใกล้ครบกำหนดใน 24 ชั่วโมง',
    id: 'Peringatkan otomatis di aplikasi saat tugas jatuh tempo dalam 24 jam',
    hi: 'अगले 24 घंटों में देय कार्यों के लिए ऐप में स्वतः अलर्ट भेजें',
    ar: 'تنبيه تلقائي داخل التطبيق عند اقتراب موعد المهمة خلال 24 ساعة',
    nl: 'Waarschuw automatisch in de app bij taken met een deadline binnen 24 uur',
  },
  'Thông báo dự án & bình luận': {
    en: 'Project & comment notifications', ja: 'プロジェクト・コメント通知', ko: '프로젝트 및 댓글 알림', zh: '项目与评论通知',
    fr: 'Notifications de projet & commentaires', de: 'Projekt- & Kommentarbenachrichtigungen', es: 'Notificaciones de proyectos y comentarios',
    pt: 'Notificações de projetos e comentários', it: 'Notifiche progetti e commenti', ru: 'Уведомления о проектах и комментариях',
    th: 'แจ้งเตือนโปรเจกต์และความคิดเห็น', id: 'Notifikasi proyek & komentar', hi: 'प्रोजेक्ट और टिप्पणी सूचनाएं', ar: 'إشعارات المشاريع والتعليقات', nl: 'Project- & reactiemeldingen',
  },
  'Nhận thông báo khi được giao nhiệm vụ mới hoặc có phản hồi từ thành viên': {
    en: 'Receive notifications when assigned a new task or when members reply',
    ja: '新しいタスクの割り当てやメンバーからの返信時に通知を受け取ります',
    ko: '새 작업 할당 또는 팀원 답변 시 알림을 받습니다',
    zh: '分配新任务或成员回复时接收通知',
    fr: 'Recevez une notification lors d’une nouvelle tâche ou réponse d’un membre',
    de: 'Erhalten Sie Benachrichtigungen bei neuen Aufgaben oder Team-Antworten',
    es: 'Recibe notificaciones al recibir nuevas tareas o respuestas de miembros',
    pt: 'Receba notificações ao receber tarefas ou respostas de membros',
    it: 'Ricevi notifiche per nuove attività o risposte dei membri',
    ru: 'Получать уведомления о новых задачах и ответах участников',
    th: 'รับการแจ้งเตือนเมื่อได้รับมอบหมายงานใหม่หรือมีสมาชิกตอบกลับ',
    id: 'Terima notifikasi saat diberi tugas baru atau ada balasan anggota',
    hi: 'नया कार्य मिलने या सदस्यों की प्रतिक्रिया पर सूचना प्राप्त करें',
    ar: 'تلقي إشعارات عند تعيين مهمة جديدة أو ردود الأعضاء',
    nl: 'Ontvang meldingen bij nieuwe taken of reacties van leden',
  },
  'Âm thanh hiệu ứng hoàn thành': {
    en: 'Completion sound effects', ja: '完了時の効果音', ko: '완료 효과음', zh: '完成提示音效',
    fr: 'Effet sonore de complétion', de: 'Abschluss-Soundeffekt', es: 'Sonido al completar',
    pt: 'Efeito sonoro ao concluir', it: 'Effetto sonoro al completamento', ru: 'Звук при завершении',
    th: 'เสียงเอฟเฟกต์เมื่อทำงานเสร็จ', id: 'Efek suara selesai', hi: 'पूर्ण होने पर ध्वनि प्रभाव', ar: 'صوت عند إكمال المهمة', nl: 'Voltooiingsgeluid',
  },
  'Phát âm thanh nhẹ nhàng chúc mừng khi bạn tick hoàn thành một nhiệm vụ': {
    en: 'Play a gentle celebratory chime when you mark a task as done',
    ja: 'タスクを完了にチェックすると心地よい効果音を再生します',
    ko: '작업을 완료로 표시할 때 부드러운 축하 효과음을 재생합니다',
    zh: '勾选完成任务时播放轻柔的庆祝音效',
    fr: 'Joue un son doux lorsque vous validez une tâche',
    de: 'Spielt einen sanften Ton ab, wenn Sie eine Aufgabe abschließen',
    es: 'Reproduce un sonido suave al marcar una tarea como completada',
    pt: 'Toca um som suave de comemoração ao concluir uma tarefa',
    it: 'Riproduce un suono leggero quando completi un’attività',
    ru: 'Воспроизводить мягкий звук при отметке задачи как выполненной',
    th: 'เล่นเสียงแสดงความยินดีเบาๆ เมื่อคุณทำเครื่องหมายว่างานเสร็จแล้ว',
    id: 'Putar suara lembut saat Anda menandai tugas selesai',
    hi: 'कार्य पूर्ण होने पर हल्की बधाई ध्वनि बजाएं',
    ar: 'تشغيل صوت لطيف عند وضع علامة مكتمل على المهمة',
    nl: 'Speel een zacht geluid af wanneer u een taak als voltooid markeert',
  },

  // Burndown Chart KPIs & Legends
  'Số Task': {
    en: 'Task Count', ja: 'タスク数', ko: '작업 수', zh: '任务数量', fr: 'Nb tâches', de: 'Aufgabenanzahl', es: 'N.º tareas',
    pt: 'Qtd. tarefas', it: 'N. attività', ru: 'Кол-во задач', th: 'จำนวนงาน', id: 'Jumlah Tugas', hi: 'कार्य संख्या', ar: 'عدد المهام', nl: 'Aantal taken',
  },
  '📋 Số Task': {
    en: '📋 Tasks', ja: '📋 タスク数', ko: '📋 작업 수', zh: '📋 任务数', fr: '📋 Tâches', de: '📋 Aufgaben', es: '📋 Tareas',
    pt: '📋 Tarefas', it: '📋 Attività', ru: '📋 Задачи', th: '📋 จำนวนงาน', id: '📋 Tugas', hi: '📋 कार्य', ar: '📋 المهام', nl: '📋 Taken',
  },
  'Tổng khối lượng': {
    en: 'Total Scope', ja: '総スコープ', ko: '전체 범위', zh: '总工作量', fr: 'Volume total', de: 'Gesamtumfang', es: 'Alcance total',
    pt: 'Escopo total', it: 'Ambito totale', ru: 'Общий объём', th: 'ปริมาณงานทั้งหมด', id: 'Total Cakupan', hi: 'कुल कार्यभार', ar: 'إجمالي النطاق', nl: 'Totale omvang',
  },
  'Đã hoàn thành': {
    en: 'Completed', ja: '完了済み', ko: '완료됨', zh: '已完成', fr: 'Terminé', de: 'Abgeschlossen', es: 'Completado',
    pt: 'Concluído', it: 'Completato', ru: 'Выполнено', th: 'เสร็จสิ้นแล้ว', id: 'Selesai', hi: 'पूर्ण', ar: 'مكتمل', nl: 'Voltooid',
  },
  'Khối lượng còn lại': {
    en: 'Remaining Work', ja: '残作業量', ko: '남은 작업', zh: '剩余工作量', fr: 'Reste à faire', de: 'Verbleibende Arbeit', es: 'Trabajo restante',
    pt: 'Trabalho restante', it: 'Lavoro rimanente', ru: 'Осталось', th: 'งานที่เหลือ', id: 'Sisa Pekerjaan', hi: 'शेष कार्य', ar: 'العمل المتبقي', nl: 'Resterend werk',
  },
  'Đánh giá tiến độ': {
    en: 'Schedule Status', ja: '進捗評価', ko: '일정 평가', zh: '进度评估', fr: 'État du planning', de: 'Fortschritt', es: 'Estado del ritmo',
    pt: 'Status do prazo', it: 'Stato avanzamento', ru: 'Оценка темпа', th: 'ประเมินความคืบหน้า', id: 'Status Progres', hi: 'प्रगति स्थिति', ar: 'تقييم التقدم', nl: 'Voortgangsstatus',
  },
  'Đúng tiến độ': {
    en: 'On Track', ja: '順調', ko: '정상 진행', zh: '按计划进行', fr: 'Dans les temps', de: 'Im Plan', es: 'En tiempo',
    pt: 'No prazo', it: 'In linea', ru: 'По графику', th: 'ตรงตามแผน', id: 'Sesuai jadwal', hi: 'समय पर', ar: 'على المسار الصحيح', nl: 'Op schema',
  },
  'Đang vượt mục tiêu kế hoạch': {
    en: 'Ahead of planned target', ja: '計画目標を上回っています', ko: '계획 목표보다 빠르게 진행 중', zh: '进度领先计划目标',
    fr: 'En avance sur l’objectif prévu', de: 'Über dem geplanten Ziel', es: 'Por delante del objetivo', pt: 'Acima da meta planejada',
    it: 'In anticipo rispetto al piano', ru: 'Опережает план', th: 'เร็วกว่าเป้าหมายที่วางไว้', id: 'Melampaui target rencana',
    hi: 'नियोजित लक्ष्य से आगे', ar: 'يتقدم على الهدف المخطط', nl: 'Voor op het geplande doel',
  },
  'Cần đẩy nhanh tiến độ xử lý': {
    en: 'Needs faster execution', ja: '処理スピードを上げる必要があります', ko: '진행 속도를 높여야 합니다', zh: '需要加快处理进度',
    fr: 'Accélération nécessaire', de: 'Tempo muss erhöht werden', es: 'Se requiere acelerar el ritmo', pt: 'Precisa acelerar o ritmo',
    it: 'Occorre accelerare il ritmo', ru: 'Требуется ускорить выполнение', th: 'ต้องเร่งดำเนินการให้เร็วขึ้น', id: 'Perlu mempercepat pengerjaan',
    hi: 'प्रगति तेज करने की आवश्यकता है', ar: 'يحتاج إلى تسريع التنفيذ', nl: 'Snellere uitvoering nodig',
  },
  'Bám sát lộ trình lý tưởng': {
    en: 'Tracking close to ideal line', ja: '理想ラインに沿って進んでいます', ko: '이상적인 일정을 따르고 있습니다', zh: '紧跟理想进度线',
    fr: 'Suit la trajectoire idéale', de: 'Folgt dem Idealverlauf', es: 'Siguiendo la línea ideal', pt: 'Seguindo o ritmo ideal',
    it: 'In linea con il percorso ideale', ru: 'Соответствует идеальному графику', th: 'เป็นไปตามแผนที่วางไว้', id: 'Mengikuti jalur ideal',
    hi: 'आदर्श योजना के अनुरूप', ar: 'يتماشى مع المسار المثالي', nl: 'Volgt de ideale lijn',
  },
  'Còn lại thực tế': {
    en: 'Actual Remaining', ja: '実際の残量', ko: '실제 잔여량', zh: '实际剩余', fr: 'Reste réel', de: 'Tatsächlich verbleibend', es: 'Restante real',
    pt: 'Restante real', it: 'Rimanente reale', ru: 'Фактический остаток', th: 'คงเหลือจริง', id: 'Sisa Aktual', hi: 'वास्तविक शेष', ar: 'المتبقي الفعلي', nl: 'Werkelijk resterend',
  },
  'Xu hướng lý tưởng': {
    en: 'Ideal Trend', ja: '理想トレンド', ko: '이상 추세', zh: '理想趋势', fr: 'Tendance idéale', de: 'Idealer Trend', es: 'Tendencia ideal',
    pt: 'Tendência ideal', it: 'Tendenza ideale', ru: 'Идеальный тренд', th: 'แนวโน้มในอุดมคติ', id: 'Tren Ideal', hi: 'आदर्श प्रवृत्ति', ar: 'الاتجاه المثالي', nl: 'Ideale trend',
  },
  'Toàn bộ Project': {
    en: 'Entire Project', ja: 'プロジェクト全体', ko: '전체 프로젝트', zh: '整个项目', fr: 'Tout le projet', de: 'Gesamtes Projekt', es: 'Todo el proyecto',
    pt: 'Projeto inteiro', it: 'Intero progetto', ru: 'Весь проект', th: 'ทั้งโปรเจกต์', id: 'Seluruh Proyek', hi: 'पूरा प्रोजेक्ट', ar: 'المشروع بأكمله', nl: 'Gehele project',
  },

  // Project Detail & Backlog
  'Chi tiết': {
    en: 'Details', ja: '詳細', ko: '상세 정보', zh: '详情', fr: 'Détails', de: 'Details', es: 'Detalles',
    pt: 'Detalhes', it: 'Dettagli', ru: 'Детали', th: 'รายละเอียด', id: 'Detail', hi: 'विवरण', ar: 'التفاصيل', nl: 'Details',
  },
  'Người thực hiện': {
    en: 'Assignee', ja: '担当者', ko: '담당자', zh: '负责人', fr: 'Assigné à', de: 'Bearbeiter', es: 'Asignado a',
    pt: 'Responsável', it: 'Assegnatario', ru: 'Исполнитель', th: 'ผู้รับผิดชอบ', id: 'Penerima Tugas', hi: 'नियुक्त व्यक्ति', ar: 'المُكلف', nl: 'Toegewezen aan',
  },
  'Chưa phân công': {
    en: 'Unassigned', ja: '未割り当て', ko: '미지정', zh: '未分配', fr: 'Non assigné', de: 'Nicht zugewiesen', es: 'Sin asignar',
    pt: 'Não atribuído', it: 'Non assegnato', ru: 'Не назначен', th: 'ยังไม่มอบหมาย', id: 'Belum ditugaskan', hi: 'असाइन नहीं', ar: 'غير معين', nl: 'Niet toegewezen',
  },
  'Độ ưu tiên': {
    en: 'Priority', ja: '優先度', ko: '우선순위', zh: '优先级', fr: 'Priorité', de: 'Priorität', es: 'Prioridad',
    pt: 'Prioridade', it: 'Priorità', ru: 'Приоритет', th: 'ความสำคัญ', id: 'Prioritas', hi: 'प्राथमिकता', ar: 'الأولوية', nl: 'Prioriteit',
  },
  'Hạn chót': {
    en: 'Due Date', ja: '期限', ko: '마감일', zh: '截止日期', fr: 'Échéance', de: 'Fälligkeitsdatum', es: 'Fecha límite',
    pt: 'Prazo', it: 'Scadenza', ru: 'Срок', th: 'กำหนดส่ง', id: 'Tenggat', hi: 'अंतिम तिथि', ar: 'الموعد النهائي', nl: 'Deadline',
  },
  'Bình luận & Lịch sử →': {
    en: 'Comments & History →', ja: 'コメントと履歴 →', ko: '댓글 및 기록 →', zh: '评论与历史 →', fr: 'Commentaires & Historique →',
    de: 'Kommentare & Verlauf →', es: 'Comentarios e historial →', pt: 'Comentários e histórico →', it: 'Commenti e cronologia →',
    ru: 'Комментарии и история →', th: 'ความคิดเห็นและประวัติ →', id: 'Komentar & Riwayat →', hi: 'टिप्पणियां और इतिहास →',
    ar: 'التعليقات والسجل ←', nl: 'Opmerkingen & Geschiedenis →',
  },
  'Đang Diễn Ra': {
    en: 'Active', ja: '進行中', ko: '진행 중', zh: '进行中', fr: 'En cours', de: 'Aktiv', es: 'En curso',
    pt: 'Em andamento', it: 'Attivo', ru: 'Активный', th: 'กำลังดำเนินการ', id: 'Sedang berlangsung', hi: 'सक्रिय', ar: 'نشط', nl: 'Actief',
  },
  'Đã Xong': {
    en: 'Completed', ja: '完了', ko: '완료', zh: '已完成', fr: 'Terminé', de: 'Abgeschlossen', es: 'Completado',
    pt: 'Concluído', it: 'Completato', ru: 'Завершён', th: 'เสร็จสิ้น', id: 'Selesai', hi: 'पूर्ण', ar: 'مكتمل', nl: 'Voltooid',
  },
  'Hoàn thành sprint': {
    en: 'Complete Sprint', ja: 'スプリントを完了', ko: '스프린트 완료', zh: '完成冲刺', fr: 'Terminer le sprint',
    de: 'Sprint abschließen', es: 'Completar sprint', pt: 'Concluir sprint', it: 'Completa sprint', ru: 'Завершить спринт',
    th: 'ปิดสปรินต์', id: 'Selesaikan sprint', hi: 'स्प्रिंट पूर्ण करें', ar: 'إنهاء السبرنت', nl: 'Sprint voltooien',
  },
  'Tạo sprint': {
    en: 'Create Sprint', ja: 'スプリント作成', ko: '스프린트 생성', zh: '创建冲刺', fr: 'Créer un sprint',
    de: 'Sprint erstellen', es: 'Crear sprint', pt: 'Criar sprint', it: 'Crea sprint', ru: 'Создать спринт',
    th: 'สร้างสปรินต์', id: 'Buat sprint', hi: 'स्प्रिंट बनाएं', ar: 'إنشاء سبرنت', nl: 'Sprint maken',
  },
  '+ Tạo nhiệm vụ': {
    en: '+ Create Issue', ja: '+ タスクを作成', ko: '+ 작업 만들기', zh: '+ 创建任务', fr: '+ Créer une tâche',
    de: '+ Aufgabe erstellen', es: '+ Crear tarea', pt: '+ Criar tarefa', it: '+ Crea attività', ru: '+ Создать задачу',
    th: '+ สร้างงาน', id: '+ Buat tugas', hi: '+ कार्य बनाएं', ar: '+ إنشاء مهمة', nl: '+ Taak maken',
  },
  'Tìm trong Backlog...': {
    en: 'Search Backlog...', ja: 'バックログを検索...', ko: '백로그 검색...', zh: '搜索待办列表...', fr: 'Rechercher dans le Backlog...',
    de: 'Backlog durchsuchen...', es: 'Buscar en Backlog...', pt: 'Buscar no Backlog...', it: 'Cerca nel Backlog...',
    ru: 'Поиск в бэклоге...', th: 'ค้นหาในแบ็กล็อก...', id: 'Cari di Backlog...', hi: 'बैकलॉग में खोजें...',
    ar: 'ابحث في قائمة الانتظار...', nl: 'Zoeken in Backlog...',
  },
  'Tất cả': {
    en: 'All', ja: 'すべて', ko: '전체', zh: '全部', fr: 'Tous', de: 'Alle', es: 'Todos',
    pt: 'Todos', it: 'Tutti', ru: 'Все', th: 'ทั้งหมด', id: 'Semua', hi: 'सभी', ar: 'الكل', nl: 'Alle',
  },
  'Chỉ việc của tôi': {
    en: 'Only My Issues', ja: '自分のタスクのみ', ko: '내 작업만', zh: '仅我的任务', fr: 'Mes tâches',
    de: 'Nur meine Aufgaben', es: 'Solo mis tareas', pt: 'Apenas minhas tarefas', it: 'Solo le mie attività',
    ru: 'Только мои', th: 'เฉพาะงานของฉัน', id: 'Hanya tugas saya', hi: 'केवल मेरे कार्य', ar: 'مهامي فقط', nl: 'Alleen mijn taken',
  },
  'Ẩn đã xong': {
    en: 'Hide Done', ja: '完了を非表示', ko: '완료 숨기기', zh: '隐藏已完成', fr: 'Masquer terminées',
    de: 'Erledigte ausblenden', es: 'Ocultar completadas', pt: 'Ocultar concluídas', it: 'Nascondi completate',
    ru: 'Скрыть готовые', th: 'ซ่อนงานที่เสร็จ', id: 'Sembunyikan selesai', hi: 'पूर्ण छिपाएं', ar: 'إخفاء المكتمل', nl: 'Voltooide verbergen',
  },
  '— Chọn Sprint khác —': {
    en: '— Select Sprint —', ja: '— スプリントを選択 —', ko: '— 스프린트 선택 —', zh: '— 选择冲刺 —', fr: '— Choisir un Sprint —',
    de: '— Sprint wählen —', es: '— Elegir Sprint —', pt: '— Selecionar Sprint —', it: '— Seleziona Sprint —',
    ru: '— Выберите спринт —', th: '— เลือกสปรินต์ —', id: '— Pilih Sprint —', hi: '— स्प्रिंट चुनें —', ar: '— اختر سبرنت —', nl: '— Kies Sprint —',
  },

  // Auth & Showcase
  'Đăng nhập hệ thống': {
    en: 'System Sign In', ja: 'システムログイン', ko: '시스템 로그인', zh: '系统登录', fr: 'Connexion au système',
    de: 'Systemanmeldung', es: 'Inicio de sesión', pt: 'Entrar no sistema', it: 'Accesso al sistema', ru: 'Вход в систему',
    th: 'เข้าสู่ระบบ', id: 'Masuk Sistem', hi: 'सिस्टम लॉगिन', ar: 'تسجيل الدخول للنظام', nl: 'Systeem aanmelden',
  },
  'Đăng nhập tài khoản': {
    en: 'Sign In to Your Account', ja: 'アカウントにログイン', ko: '계정 로그인', zh: '登录账户', fr: 'Connexion au compte',
    de: 'Bei Ihrem Konto anmelden', es: 'Inicia sesión en tu cuenta', pt: 'Entre na sua conta', it: 'Accedi al tuo account',
    ru: 'Вход в аккаунт', th: 'เข้าสู่ระบบบัญชีของคุณ', id: 'Masuk ke Akun Anda', hi: 'अपने खाते में साइन इन करें',
    ar: 'تسجيل الدخول إلى حسابك', nl: 'Inloggen op uw account',
  },
  'Chào mừng bạn quay trở lại cùng TaskFlow': {
    en: 'Welcome back to TaskFlow', ja: 'TaskFlowへようこそ', ko: 'TaskFlow에 다시 오신 것을 환영합니다', zh: '欢迎回到 TaskFlow',
    fr: 'Ravi de vous revoir sur TaskFlow', de: 'Willkommen zurück bei TaskFlow', es: 'Bienvenido de nuevo a TaskFlow',
    pt: 'Bem-vindo de volta ao TaskFlow', it: 'Bentornato su TaskFlow', ru: 'С возвращением в TaskFlow',
    th: 'ยินดีต้อนรับกลับมาที่ TaskFlow', id: 'Selamat datang kembali di TaskFlow', hi: 'TaskFlow में वापस स्वागत है',
    ar: 'مرحباً بعودتك إلى TaskFlow', nl: 'Welkom terug bij TaskFlow',
  },
  'Mật khẩu *': {
    en: 'Password *', ja: 'パスワード *', ko: '비밀번호 *', zh: '密码 *', fr: 'Mot de passe *', de: 'Passwort *', es: 'Contraseña *',
    pt: 'Senha *', it: 'Password *', ru: 'Пароль *', th: 'รหัสผ่าน *', id: 'Kata sandi *', hi: 'पासवर्ड *', ar: 'كلمة المرور *', nl: 'Wachtwoord *',
  },
  'Quên mật khẩu?': {
    en: 'Forgot password?', ja: 'パスワードをお忘れですか？', ko: '비밀번호를 잊으셨나요?', zh: '忘记密码？', fr: 'Mot de passe oublié ?',
    de: 'Passwort vergessen?', es: '¿Olvidaste tu contraseña?', pt: 'Esqueceu a senha?', it: 'Password dimenticata?', ru: 'Забыли пароль?',
    th: 'ลืมรหัสผ่าน?', id: 'Lupa kata sandi?', hi: 'पासवर्ड भूल गए?', ar: 'هل نسيت كلمة المرور؟', nl: 'Wachtwoord vergeten?',
  },
  'Đăng nhập': {
    en: 'Sign In', ja: 'ログイン', ko: '로그인', zh: '登录', fr: 'Se connecter', de: 'Anmelden', es: 'Iniciar sesión',
    pt: 'Entrar', it: 'Accedi', ru: 'Войти', th: 'เข้าสู่ระบบ', id: 'Masuk', hi: 'साइन इन करें', ar: 'تسجيل الدخول', nl: 'Inloggen',
  },
  'hoặc tiếp tục với': {
    en: 'or continue with', ja: 'または次で続行', ko: '또는 다음으로 계속', zh: '或通过以下方式继续', fr: 'ou continuer avec',
    de: 'oder weiter mit', es: 'o continúa con', pt: 'ou continue com', it: 'o continua con', ru: 'или продолжить через',
    th: 'หรือดำเนินการต่อด้วย', id: 'atau lanjutkan dengan', hi: 'या इसके साथ जारी रखें', ar: 'أو تابع باستخدام', nl: 'of ga verder met',
  },
  'Đăng nhập với Google': {
    en: 'Sign in with Google', ja: 'Googleでログイン', ko: 'Google로 로그인', zh: '使用 Google 登录', fr: 'Se connecter avec Google',
    de: 'Mit Google anmelden', es: 'Iniciar sesión con Google', pt: 'Entrar com o Google', it: 'Accedi con Google',
    ru: 'Войти через Google', th: 'เข้าสู่ระบบด้วย Google', id: 'Masuk dengan Google', hi: 'Google से साइन इन करें',
    ar: 'تسجيل الدخول عبر Google', nl: 'Inloggen met Google',
  },
  'Đăng ký ngay': {
    en: 'Sign up now', ja: '今すぐ登録', ko: '지금 가입하기', zh: '立即注册', fr: 'S’inscrire', de: 'Jetzt registrieren', es: 'Regístrate ahora',
    pt: 'Cadastre-se agora', it: 'Registrati ora', ru: 'Зарегистрироваться', th: 'สมัครเลย', id: 'Daftar sekarang', hi: 'अभी साइन अप करें', ar: 'سجل الآن', nl: 'Nu registreren',
  },
};

const PATTERN_RULES = [
  {
    regex: /^(\d+)\s+nhiệm vụ$/,
    render: (m, lang) => {
      const n = m[1];
      const map = {
        en: `${n} tasks`, ja: `${n} タスク`, ko: `${n}개 작업`, zh: `${n} 个任务`, fr: `${n} tâches`, de: `${n} Aufgaben`,
        es: `${n} tareas`, pt: `${n} tarefas`, it: `${n} attività`, ru: `${n} задач`, th: `${n} งาน`, id: `${n} tugas`,
        hi: `${n} कार्य`, ar: `${n} مهام`, nl: `${n} taken`,
      };
      return map[lang];
    },
  },
  {
    regex: /^Chuyển\s+(Cần làm|Đang làm|Hoàn thành|Đã hủy)$/,
    render: (m, lang) => {
      const statusText = EXACT_PHRASES[m[1]]?.[lang] || m[1];
      const prefixes = {
        en: `Move to ${statusText}`, ja: `${statusText}へ移動`, ko: `${statusText}(으)로 이동`, zh: `移至${statusText}`,
        fr: `Vers ${statusText}`, de: `Zu ${statusText}`, es: `Mover a ${statusText}`, pt: `Mover para ${statusText}`,
        it: `Sposta in ${statusText}`, ru: `В ${statusText}`, th: `ย้ายไป ${statusText}`, id: `Pindah ke ${statusText}`,
        hi: `${statusText} में ले जाएं`, ar: `نقل إلى ${statusText}`, nl: `Naar ${statusText}`,
      };
      return prefixes[lang];
    },
  },
  {
    regex: /^Hoàn thành:\s*(\d+%)$/,
    render: (m, lang) => {
      const pct = m[1];
      const map = {
        en: `Completed: ${pct}`, ja: `完了: ${pct}`, ko: `완료: ${pct}`, zh: `已完成: ${pct}`, fr: `Terminé : ${pct}`,
        de: `Abgeschlossen: ${pct}`, es: `Completado: ${pct}`, pt: `Concluído: ${pct}`, it: `Completato: ${pct}`,
        ru: `Выполнено: ${pct}`, th: `เสร็จสิ้น: ${pct}`, id: `Selesai: ${pct}`, hi: `पूर्ण: ${pct}`, ar: `مكتمل: ${pct}`, nl: `Voltooid: ${pct}`,
      };
      return map[lang];
    },
  },
  {
    regex: /^Khởi đầu\s*\(([^)]+)\)$/,
    render: (m, lang) => {
      const d = m[1];
      const map = {
        en: `Start (${d})`, ja: `開始 (${d})`, ko: `시작 (${d})`, zh: `开始 (${d})`, fr: `Début (${d})`, de: `Start (${d})`,
        es: `Inicio (${d})`, pt: `Início (${d})`, it: `Inizio (${d})`, ru: `Начало (${d})`, th: `เริ่มต้น (${d})`, id: `Mulai (${d})`,
        hi: `प्रारंभ (${d})`, ar: `البداية (${d})`, nl: `Start (${d})`,
      };
      return map[lang];
    },
  },
  {
    regex: /^Hạn đích\s*\(([^)]+)\)$/,
    render: (m, lang) => {
      const d = m[1];
      const map = {
        en: `Target (${d})`, ja: `目標 (${d})`, ko: `목표 (${d})`, zh: `目标 (${d})`, fr: `Fin prévue (${d})`, de: `Ziel (${d})`,
        es: `Meta (${d})`, pt: `Prazo (${d})`, it: `Obiettivo (${d})`, ru: `Дедлайн (${d})`, th: `เป้าหมาย (${d})`, id: `Target (${d})`,
        hi: `लक्ष्य (${d})`, ar: `الموعد (${d})`, nl: `Doel (${d})`,
      };
      return map[lang];
    },
  },
  {
    regex: /^Nhanh hơn\s*\(([^)]+)\)$/,
    render: (m, lang) => {
      const v = m[1];
      const map = {
        en: `Ahead (${v})`, ja: `予定より早い (${v})`, ko: `앞섬 (${v})`, zh: `领先 (${v})`, fr: `En avance (${v})`,
        de: `Voraus (${v})`, es: `Adelantado (${v})`, pt: `Adiantado (${v})`, it: `In anticipo (${v})`,
        ru: `Опережение (${v})`, th: `เร็วกว่า (${v})`, id: `Lebih cepat (${v})`, hi: `आगे (${v})`, ar: `متقدم (${v})`, nl: `Vooruit (${v})`,
      };
      return map[lang];
    },
  },
  {
    regex: /^Chậm hơn\s*\(([^)]+)\)$/,
    render: (m, lang) => {
      const v = m[1];
      const map = {
        en: `Behind (${v})`, ja: `遅れ (${v})`, ko: `지연 (${v})`, zh: `滞后 (${v})`, fr: `En retard (${v})`,
        de: `Verzögert (${v})`, es: `Atrasado (${v})`, pt: `Atrasado (${v})`, it: `In ritardo (${v})`,
        ru: `Отставание (${v})`, th: `ช้ากว่า (${v})`, id: `Terlambat (${v})`, hi: `पीछे (${v})`, ar: `متأخر (${v})`, nl: `Achter (${v})`,
      };
      return map[lang];
    },
  },
  {
    regex: /^(\d+)\s+tasks?\s+tổng cộng$/i,
    render: (m, lang) => {
      const n = m[1];
      const map = {
        en: `${n} total tasks`, ja: `合計 ${n} タスク`, ko: `총 ${n}개 작업`, zh: `共 ${n} 个任务`, fr: `${n} tâches au total`,
        de: `${n} Aufgaben gesamt`, es: `${n} tareas en total`, pt: `${n} tarefas no total`, it: `${n} attività totali`,
        ru: `Всего задач: ${n}`, th: `ทั้งหมด ${n} งาน`, id: `Total ${n} tugas`, hi: `कुल ${n} कार्य`, ar: `إجمالي ${n} مهام`, nl: `${n} taken in totaal`,
      };
      return map[lang];
    },
  },
  {
    regex: /^(\d+)\s+thông báo chưa đọc$/,
    render: (m, lang) => {
      const n = m[1];
      const map = {
        en: `${n} unread notifications`, ja: `未読通知 ${n}件`, ko: `읽지 않은 알림 ${n}개`, zh: `${n} 条未读通知`,
        fr: `${n} non lues`, de: `${n} ungelesen`, es: `${n} sin leer`, pt: `${n} não lidas`, it: `${n} non lette`,
        ru: `${n} непрочитанных`, th: `ยังไม่อ่าน ${n} รายการ`, id: `${n} belum dibaca`, hi: `${n} अपठित सूचनाएं`,
        ar: `${n} إشعارات غير مقروءة`, nl: `${n} ongelezen`,
      };
      return map[lang];
    },
  },
  {
    regex: /^(\d+)%\s+tiến độ\s*\(([^)]+)\)$/,
    render: (m, lang) => {
      const pct = m[1];
      const ratio = m[2];
      const map = {
        en: `${pct}% progress (${ratio})`, ja: `進捗 ${pct}% (${ratio})`, ko: `진행률 ${pct}% (${ratio})`, zh: `进度 ${pct}% (${ratio})`,
        fr: `${pct}% d’avancement (${ratio})`, de: `${pct}% Fortschritt (${ratio})`, es: `${pct}% progreso (${ratio})`, pt: `${pct}% concluído (${ratio})`,
        it: `${pct}% completato (${ratio})`, ru: `Прогресс ${pct}% (${ratio})`, th: `คืบหน้า ${pct}% (${ratio})`, id: `Progres ${pct}% (${ratio})`,
        hi: `${pct}% प्रगति (${ratio})`, ar: `التقدم ${pct}% (${ratio})`, nl: `${pct}% voortgang (${ratio})`,
      };
      return map[lang];
    },
  },
  {
    regex: /^(\d+)\s+Cần làm\s*·\s*(\d+)\s+Đang làm$/,
    render: (m, lang) => {
      const a = m[1];
      const b = m[2];
      const todo = EXACT_PHRASES['Cần làm']?.[lang] || 'To Do';
      const inProg = EXACT_PHRASES['Đang làm']?.[lang] || 'In Progress';
      return `${a} ${todo} · ${b} ${inProg}`;
    },
  },
  {
    regex: /^(.+?)\s*·\s*(\d+)\s+ngày\s*·\s*(.+)$/,
    render: (m, lang) => {
      const range = m[1];
      const days = m[2];
      const unit = EXACT_PHRASES[m[3]]?.[lang] || m[3];
      const dayWord = {
        en: 'days', ja: '日', ko: '일', zh: '天', fr: 'jours', de: 'Tage', es: 'días', pt: 'dias',
        it: 'giorni', ru: 'дн.', th: 'วัน', id: 'hari', hi: 'दिन', ar: 'أيام', nl: 'dagen',
      }[lang] || 'days';
      return `${range} · ${days} ${dayWord} · ${unit}`;
    },
  },
];

export function translateUiPhrase(text, lang) {
  if (!text || lang === 'vi') return null;
  const trimmed = text.trim();
  if (!trimmed) return null;

  const exact = EXACT_PHRASES[trimmed]?.[lang];
  if (exact) {
    return text.replace(trimmed, exact);
  }

  for (const rule of PATTERN_RULES) {
    const match = trimmed.match(rule.regex);
    if (match) {
      const translated = rule.render(match, lang);
      if (translated) return text.replace(trimmed, translated);
    }
  }

  return null;
}

export function getExactPhraseEntry(text) {
  return EXACT_PHRASES[text?.trim()] || null;
}
