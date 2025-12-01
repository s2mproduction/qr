document.addEventListener('DOMContentLoaded', function() {
    // Elements
    const sidebar = document.getElementById('sidebar');
    const menuToggle = document.getElementById('menu-toggle');
    const sidebarClose = document.getElementById('sidebar-close');
    const themeToggle = document.getElementById('theme-toggle');
    const navItems = document.querySelectorAll('.nav-item[data-type]');
    const formContainer = document.getElementById('form-container');
    const pageTitle = document.getElementById('page-title');
    const pageDesc = document.getElementById('page-desc');
    const generateBtn = document.getElementById('generate-btn');
    const qrContainer = document.getElementById('qr-container');
    const qrPlaceholder = document.getElementById('qr-placeholder');
    const downloadActions = document.getElementById('download-actions');
    const fullscreenBtn = document.getElementById('fullscreen-btn');
    const fullscreenModal = document.getElementById('fullscreen-modal');
    const modalClose = document.getElementById('modal-close');
    const modalQr = document.getElementById('modal-qr');
    const loadingScreen = document.getElementById('loading-screen');

    // State
    let currentType = 'url';
    let currentSize = 256;
    let currentColor = '#000000';
    let currentBgColor = 'transparent';
    let isTransparentBg = true;
    let currentErrorLevel = 'H';
    let currentLogo = null;
    let totalGenerated = parseInt(localStorage.getItem('totalGenerated') || '0');
    let currentTipIndex = 0;



    // Tips
    const tips = [
        'Gunakan Error Correction "High" untuk QR Code yang akan dicetak di permukaan tidak rata.',
        'Warna gelap untuk QR dan terang untuk background memberikan hasil scan terbaik.',
        'QR Code dengan ukuran minimal 2x2 cm lebih mudah di-scan.',
        'Hindari menggunakan warna yang terlalu mirip antara QR dan background.',
        'Simpan QR Code dalam format SVG untuk kualitas cetak terbaik.',
        'Tekan Ctrl+Enter untuk generate QR Code dengan cepat.',
        'Gunakan fitur Bulk Generate untuk membuat banyak QR Code sekaligus.',
        'QR Code WiFi memudahkan tamu untuk terhubung tanpa mengetik password.',
        'Tambahkan logo di tengah QR Code untuk branding yang lebih profesional.',
        'Export ke PDF untuk hasil cetak yang lebih rapi dengan margin.'
    ];

    // Form Templates
    const formTemplates = {
        url: `
            <div class="form-group">
                <label>URL / Link</label>
                <input type="url" class="form-input" id="input-url" placeholder="https://example.com">
            </div>
        `,
        text: `
            <div class="form-group">
                <label>Teks</label>
                <textarea class="form-input" id="input-text" placeholder="Masukkan teks apapun..."></textarea>
            </div>
        `,
        wifi: `
            <div class="form-group">
                <label>Nama WiFi (SSID)</label>
                <input type="text" class="form-input" id="input-ssid" placeholder="Nama WiFi">
            </div>
            <div class="form-group">
                <label>Password</label>
                <div class="password-wrapper">
                    <input type="password" class="form-input" id="input-password" placeholder="Password WiFi">
                    <button type="button" class="toggle-password" id="toggle-password">👁️</button>
                </div>
            </div>
            <div class="form-group">
                <label>Tipe Keamanan</label>
                <div class="select-wrapper">
                    <select class="form-input" id="input-security">
                        <option value="WPA">WPA/WPA2</option>
                        <option value="WEP">WEP</option>
                        <option value="nopass">Tanpa Password</option>
                    </select>
                </div>
            </div>
            <div class="form-group">
                <label class="checkbox-label">
                    <input type="checkbox" id="input-hidden">
                    <span>Jaringan Tersembunyi</span>
                </label>
            </div>
        `,
        vcard: `
            <div class="form-group">
                <label>Nama Lengkap</label>
                <input type="text" class="form-input" id="input-name" placeholder="John Doe">
            </div>
            <div class="form-group">
                <label>Telepon</label>
                <input type="tel" class="form-input" id="input-phone" placeholder="+62812345678">
            </div>
            <div class="form-group">
                <label>Email</label>
                <input type="email" class="form-input" id="input-email" placeholder="email@example.com">
            </div>
            <div class="form-group">
                <label>Perusahaan</label>
                <input type="text" class="form-input" id="input-company" placeholder="Nama Perusahaan">
            </div>
            <div class="form-group">
                <label>Jabatan</label>
                <input type="text" class="form-input" id="input-title" placeholder="CEO">
            </div>
            <div class="form-group">
                <label>Website</label>
                <input type="url" class="form-input" id="input-website" placeholder="https://website.com">
            </div>
            <div class="form-group">
                <label>Alamat</label>
                <textarea class="form-input" id="input-address" placeholder="Alamat lengkap..." rows="2"></textarea>
            </div>
        `,
        email: `
            <div class="form-group">
                <label>Alamat Email</label>
                <input type="email" class="form-input" id="input-email" placeholder="email@example.com">
            </div>
            <div class="form-group">
                <label>Subject</label>
                <input type="text" class="form-input" id="input-subject" placeholder="Subject email">
            </div>
            <div class="form-group">
                <label>Pesan</label>
                <textarea class="form-input" id="input-message" placeholder="Isi pesan..."></textarea>
            </div>
        `,
        phone: `
            <div class="form-group">
                <label>Nomor Telepon</label>
                <input type="tel" class="form-input" id="input-phone" placeholder="+6281234567890">
            </div>
        `,
        sms: `
            <div class="form-group">
                <label>Nomor Telepon</label>
                <input type="tel" class="form-input" id="input-phone" placeholder="+6281234567890">
            </div>
            <div class="form-group">
                <label>Pesan</label>
                <textarea class="form-input" id="input-message" placeholder="Isi pesan SMS..."></textarea>
            </div>
        `,
        location: `
            <div class="form-group">
                <label>Latitude</label>
                <input type="text" class="form-input" id="input-lat" placeholder="-6.2088">
            </div>
            <div class="form-group">
                <label>Longitude</label>
                <input type="text" class="form-input" id="input-lng" placeholder="106.8456">
            </div>
            <div class="form-group">
                <label>Nama Lokasi (Opsional)</label>
                <input type="text" class="form-input" id="input-location-name" placeholder="Monas Jakarta">
            </div>
            <button type="button" class="btn btn-outline btn-sm-full" id="get-location">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
                    <circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/>
                </svg>
                Gunakan Lokasi Saat Ini
            </button>
        `,
        event: `
            <div class="form-group">
                <label>Nama Event</label>
                <input type="text" class="form-input" id="input-event-name" placeholder="Meeting Bulanan">
            </div>
            <div class="form-group">
                <label>Lokasi</label>
                <input type="text" class="form-input" id="input-event-location" placeholder="Ruang Meeting Lt. 5">
            </div>
            <div class="form-group">
                <label>Tanggal & Waktu Mulai</label>
                <input type="datetime-local" class="form-input" id="input-event-start">
            </div>
            <div class="form-group">
                <label>Tanggal & Waktu Selesai</label>
                <input type="datetime-local" class="form-input" id="input-event-end">
            </div>
            <div class="form-group">
                <label>Deskripsi</label>
                <textarea class="form-input" id="input-event-desc" placeholder="Deskripsi event..." rows="2"></textarea>
            </div>
        `,
        social: `
            <div class="form-group">
                <label>Platform</label>
                <div class="select-wrapper">
                    <select class="form-input" id="input-platform">
                        <option value="instagram">Instagram</option>
                        <option value="facebook">Facebook</option>
                        <option value="twitter">Twitter/X</option>
                        <option value="tiktok">TikTok</option>
                        <option value="youtube">YouTube</option>
                        <option value="linkedin">LinkedIn</option>
                        <option value="whatsapp">WhatsApp</option>
                        <option value="telegram">Telegram</option>
                    </select>
                </div>
            </div>
            <div class="form-group">
                <label>Username / ID</label>
                <input type="text" class="form-input" id="input-social-id" placeholder="@username">
            </div>
        `
    };

    const typeInfo = {
        url: { title: 'URL / Link', desc: 'Buat QR Code untuk website atau link apapun' },
        text: { title: 'Teks', desc: 'Buat QR Code untuk teks atau pesan' },
        wifi: { title: 'WiFi', desc: 'Bagikan koneksi WiFi dengan mudah' },
        vcard: { title: 'Kontak', desc: 'Buat kartu kontak digital (vCard)' },
        email: { title: 'Email', desc: 'Buat QR Code untuk mengirim email' },
        phone: { title: 'Telepon', desc: 'Buat QR Code untuk panggilan telepon' },
        sms: { title: 'SMS', desc: 'Buat QR Code untuk mengirim SMS' },
        location: { title: 'Lokasi', desc: 'Bagikan lokasi Google Maps' },
        event: { title: 'Event', desc: 'Buat QR Code untuk event kalender' },
        social: { title: 'Social Media', desc: 'Link ke profil social media' }
    };

    // Initialize
    init();

    function init() {
        loadTheme();
        renderForm(currentType);
        showTip();
        setupEventListeners();
        updatePreviewBackground();
        
        // Hide loading screen
        setTimeout(() => {
            loadingScreen.classList.add('hidden');
        }, 800);
    }

    function setupEventListeners() {
        // Sidebar toggle
        menuToggle.addEventListener('click', () => toggleSidebar(true));
        sidebarClose.addEventListener('click', () => toggleSidebar(false));

        // Theme toggle
        themeToggle.addEventListener('click', toggleTheme);

        // Nav items
        navItems.forEach(item => {
            item.addEventListener('click', () => {
                navItems.forEach(i => i.classList.remove('active'));
                item.classList.add('active');
                currentType = item.dataset.type;
                renderForm(currentType);
                updatePageInfo();
                toggleSidebar(false);
            });
        });

        // Size buttons
        document.querySelectorAll('.size-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.size-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                currentSize = parseInt(btn.dataset.size);
            });
        });

        // Color buttons
        document.querySelectorAll('.color-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.color-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                currentColor = btn.dataset.color;
                document.getElementById('custom-color').value = currentColor;
            });
        });

        document.getElementById('custom-color').addEventListener('input', (e) => {
            document.querySelectorAll('.color-btn').forEach(b => b.classList.remove('active'));
            currentColor = e.target.value;
        });

        // Background color buttons
        document.querySelectorAll('.bg-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.bg-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                currentBgColor = btn.dataset.color;
                isTransparentBg = currentBgColor === 'transparent';
                updatePreviewBackground();
                if (!isTransparentBg) {
                    document.getElementById('custom-bg').value = currentBgColor;
                }
            });
        });

        document.getElementById('custom-bg').addEventListener('input', (e) => {
            document.querySelectorAll('.bg-btn').forEach(b => b.classList.remove('active'));
            currentBgColor = e.target.value;
            isTransparentBg = false;
            updatePreviewBackground();
        });

        // Error correction
        document.getElementById('error-correction').addEventListener('change', (e) => {
            currentErrorLevel = e.target.value;
        });

        // Generate
        generateBtn.addEventListener('click', generateQR);

        // Download PNG
        document.getElementById('download-png').addEventListener('click', downloadPNG);

        // Download SVG
        document.getElementById('download-svg').addEventListener('click', downloadSVG);

        // Copy
        document.getElementById('copy-btn').addEventListener('click', copyToClipboard);

        // Share
        document.getElementById('share-btn').addEventListener('click', shareQR);

        // Print
        document.getElementById('print-btn').addEventListener('click', printQR);

        // Fullscreen
        fullscreenBtn.addEventListener('click', openFullscreen);
        modalClose.addEventListener('click', closeFullscreen);
        fullscreenModal.addEventListener('click', (e) => {
            if (e.target === fullscreenModal) closeFullscreen();
        });

        // Tips
        document.getElementById('next-tip').addEventListener('click', nextTip);

        // Scan QR
        document.getElementById('scan-qr-btn').addEventListener('click', openScanModal);
        document.getElementById('scan-modal-close').addEventListener('click', closeScanModal);
        document.getElementById('scan-modal').addEventListener('click', (e) => {
            if (e.target.id === 'scan-modal') closeScanModal();
        });
        document.getElementById('upload-qr-btn').addEventListener('click', () => {
            document.getElementById('qr-file-input').click();
        });
        document.getElementById('qr-file-input').addEventListener('change', handleQRUpload);

        // Bulk Generate
        document.getElementById('bulk-generate-btn').addEventListener('click', openBulkModal);
        document.getElementById('bulk-modal-close').addEventListener('click', closeBulkModal);
        document.getElementById('bulk-modal').addEventListener('click', (e) => {
            if (e.target.id === 'bulk-modal') closeBulkModal();
        });
        document.getElementById('bulk-generate-start').addEventListener('click', startBulkGenerate);

        // Keyboard shortcuts
        document.getElementById('keyboard-shortcuts').addEventListener('click', openShortcutsModal);
        document.getElementById('shortcuts-modal-close').addEventListener('click', closeShortcutsModal);
        document.getElementById('shortcuts-modal').addEventListener('click', (e) => {
            if (e.target.id === 'shortcuts-modal') closeShortcutsModal();
        });

        // Keyboard shortcuts handler
        document.addEventListener('keydown', handleKeyboardShortcuts);

        // Logo upload
        document.getElementById('upload-logo-btn').addEventListener('click', () => {
            document.getElementById('qr-logo-input').click();
        });
        document.getElementById('qr-logo-input').addEventListener('change', handleLogoUpload);
        document.getElementById('remove-logo-btn').addEventListener('click', removeLogo);



        // PDF Download
        document.getElementById('download-pdf').addEventListener('click', downloadPDF);
    }


    // Keyboard Shortcuts
    function handleKeyboardShortcuts(e) {
        // Ctrl + Enter = Generate
        if (e.ctrlKey && e.key === 'Enter') {
            e.preventDefault();
            generateQR();
        }
        // Ctrl + S = Download PNG
        if (e.ctrlKey && e.key === 's') {
            e.preventDefault();
            downloadPNG();
        }
        // Ctrl + D = Toggle Dark Mode
        if (e.ctrlKey && e.key === 'd') {
            e.preventDefault();
            toggleTheme();
        }
        // Ctrl + K = Scan QR
        if (e.ctrlKey && e.key === 'k') {
            e.preventDefault();
            openScanModal();
        }
        // Escape = Close modals
        if (e.key === 'Escape') {
            closeAllModals();
        }
    }

    function closeAllModals() {
        fullscreenModal.classList.remove('active');
        document.getElementById('scan-modal').classList.remove('active');
        document.getElementById('bulk-modal').classList.remove('active');
        document.getElementById('shortcuts-modal').classList.remove('active');
        stopCamera();
    }

    function toggleSidebar(show) {
        sidebar.classList.toggle('active', show);
        let overlay = document.querySelector('.sidebar-overlay');
        if (show && !overlay) {
            overlay = document.createElement('div');
            overlay.className = 'sidebar-overlay active';
            overlay.addEventListener('click', () => toggleSidebar(false));
            document.body.appendChild(overlay);
        } else if (overlay) {
            overlay.classList.toggle('active', show);
            if (!show) setTimeout(() => overlay.remove(), 200);
        }
    }

    function toggleTheme() {
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        document.documentElement.setAttribute('data-theme', isDark ? 'light' : 'dark');
        localStorage.setItem('theme', isDark ? 'light' : 'dark');
    }

    function loadTheme() {
        const saved = localStorage.getItem('theme');
        if (saved) {
            document.documentElement.setAttribute('data-theme', saved);
        } else {
            document.documentElement.setAttribute('data-theme', 'light');
            localStorage.setItem('theme', 'light');
        }
    }

    function renderForm(type) {
        formContainer.innerHTML = formTemplates[type] || formTemplates.url;
        
        // Setup special form handlers
        if (type === 'wifi') {
            setupPasswordToggle();
        }
        if (type === 'location') {
            setupLocationButton();
        }
    }

    function setupPasswordToggle() {
        const toggleBtn = document.getElementById('toggle-password');
        const passwordInput = document.getElementById('input-password');
        if (toggleBtn && passwordInput) {
            toggleBtn.addEventListener('click', () => {
                const type = passwordInput.type === 'password' ? 'text' : 'password';
                passwordInput.type = type;
                toggleBtn.textContent = type === 'password' ? '👁️' : '🙈';
            });
        }
    }

    function setupLocationButton() {
        const btn = document.getElementById('get-location');
        if (btn) {
            btn.addEventListener('click', () => {
                if (navigator.geolocation) {
                    btn.disabled = true;
                    btn.innerHTML = '<span class="loading-spinner-sm"></span> Mendapatkan lokasi...';
                    navigator.geolocation.getCurrentPosition(
                        (position) => {
                            document.getElementById('input-lat').value = position.coords.latitude.toFixed(6);
                            document.getElementById('input-lng').value = position.coords.longitude.toFixed(6);
                            btn.disabled = false;
                            btn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/></svg> Gunakan Lokasi Saat Ini`;
                            showToast('Lokasi berhasil didapatkan!', 'success');
                        },
                        (error) => {
                            btn.disabled = false;
                            btn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/></svg> Gunakan Lokasi Saat Ini`;
                            showToast('Gagal mendapatkan lokasi', 'error');
                        }
                    );
                } else {
                    showToast('Geolocation tidak didukung', 'error');
                }
            });
        }
    }

    function updatePageInfo() {
        const info = typeInfo[currentType];
        pageTitle.textContent = info.title;
        pageDesc.textContent = info.desc;
    }



    function updatePreviewBackground() {
        const qrPreview = document.querySelector('.qr-preview');
        if (isTransparentBg) {
            qrPreview.classList.add('transparent-bg');
            qrPreview.style.backgroundColor = '';
        } else {
            qrPreview.classList.remove('transparent-bg');
            qrPreview.style.backgroundColor = currentBgColor;
        }
    }

    function showTip() {
        document.getElementById('tip-content').innerHTML = `<p>${tips[currentTipIndex]}</p>`;
    }

    function nextTip() {
        currentTipIndex = (currentTipIndex + 1) % tips.length;
        showTip();
    }

    function getQRData() {
        switch (currentType) {
            case 'url':
                return document.getElementById('input-url')?.value || '';
            case 'text':
                return document.getElementById('input-text')?.value || '';
            case 'wifi':
                const ssid = document.getElementById('input-ssid')?.value || '';
                const password = document.getElementById('input-password')?.value || '';
                const security = document.getElementById('input-security')?.value || 'WPA';
                const hidden = document.getElementById('input-hidden')?.checked ? 'true' : 'false';
                return `WIFI:T:${security};S:${ssid};P:${password};H:${hidden};;`;
            case 'vcard':
                const name = document.getElementById('input-name')?.value || '';
                const phone = document.getElementById('input-phone')?.value || '';
                const email = document.getElementById('input-email')?.value || '';
                const company = document.getElementById('input-company')?.value || '';
                const title = document.getElementById('input-title')?.value || '';
                const website = document.getElementById('input-website')?.value || '';
                const address = document.getElementById('input-address')?.value || '';
                return `BEGIN:VCARD\nVERSION:3.0\nFN:${name}\nTEL:${phone}\nEMAIL:${email}\nORG:${company}\nTITLE:${title}\nURL:${website}\nADR:;;${address};;;;\nEND:VCARD`;
            case 'email':
                const emailAddr = document.getElementById('input-email')?.value || '';
                const subject = document.getElementById('input-subject')?.value || '';
                const message = document.getElementById('input-message')?.value || '';
                return `mailto:${emailAddr}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
            case 'phone':
                return `tel:${document.getElementById('input-phone')?.value || ''}`;
            case 'sms':
                const smsPhone = document.getElementById('input-phone')?.value || '';
                const smsMsg = document.getElementById('input-message')?.value || '';
                return `sms:${smsPhone}?body=${encodeURIComponent(smsMsg)}`;
            case 'location':
                const lat = document.getElementById('input-lat')?.value || '';
                const lng = document.getElementById('input-lng')?.value || '';
                const locName = document.getElementById('input-location-name')?.value || '';
                if (locName) {
                    return `geo:${lat},${lng}?q=${lat},${lng}(${encodeURIComponent(locName)})`;
                }
                return `geo:${lat},${lng}`;
            case 'event':
                const eventName = document.getElementById('input-event-name')?.value || '';
                const eventLoc = document.getElementById('input-event-location')?.value || '';
                const eventStart = document.getElementById('input-event-start')?.value || '';
                const eventEnd = document.getElementById('input-event-end')?.value || '';
                const eventDesc = document.getElementById('input-event-desc')?.value || '';
                const formatDate = (d) => d ? d.replace(/[-:]/g, '').replace('T', 'T') + '00' : '';
                return `BEGIN:VEVENT\nSUMMARY:${eventName}\nLOCATION:${eventLoc}\nDTSTART:${formatDate(eventStart)}\nDTEND:${formatDate(eventEnd)}\nDESCRIPTION:${eventDesc}\nEND:VEVENT`;
            case 'social':
                const platform = document.getElementById('input-platform')?.value || '';
                const socialId = document.getElementById('input-social-id')?.value?.replace('@', '') || '';
                const socialUrls = {
                    instagram: `https://instagram.com/${socialId}`,
                    facebook: `https://facebook.com/${socialId}`,
                    twitter: `https://twitter.com/${socialId}`,
                    tiktok: `https://tiktok.com/@${socialId}`,
                    youtube: `https://youtube.com/@${socialId}`,
                    linkedin: `https://linkedin.com/in/${socialId}`,
                    whatsapp: `https://wa.me/${socialId}`,
                    telegram: `https://t.me/${socialId}`
                };
                return socialUrls[platform] || '';
            default:
                return '';
        }
    }

    function generateQR() {
        const data = getQRData();
        if (!data || data.length < 3) {
            showToast('Masukkan data terlebih dahulu', 'error');
            return;
        }

        // Clear previous
        qrContainer.innerHTML = '';
        qrPlaceholder.style.display = 'none';
        qrContainer.classList.add('active');

        // Error correction level - use H if logo is present for better scanning
        const errorLevels = { L: QRCode.CorrectLevel.L, M: QRCode.CorrectLevel.M, Q: QRCode.CorrectLevel.Q, H: QRCode.CorrectLevel.H };
        const errorLevel = currentLogo ? 'H' : currentErrorLevel;

        // Use white for QR generation if transparent (will be made transparent after)
        const bgColorForQR = isTransparentBg ? '#ffffff' : currentBgColor;

        // HD Quality - generate at 4x resolution for super crisp output
        const hdMultiplier = 4;
        const hdSize = currentSize * hdMultiplier;

        new QRCode(qrContainer, {
            text: data,
            width: hdSize,
            height: hdSize,
            colorDark: currentColor,
            colorLight: bgColorForQR,
            correctLevel: errorLevels[errorLevel]
        });

        // Scale down canvas for display - compact size for clean layout
        setTimeout(() => {
            const canvas = qrContainer.querySelector('canvas');
            if (canvas) {
                // Fixed compact display size - HD quality kept internally for download
                const displaySize = 130;
                canvas.style.width = displaySize + 'px';
                canvas.style.height = displaySize + 'px';
            }
        }, 50);

        // Process QR Code after generation - use longer delay to ensure QR is fully rendered
        const processQR = () => {
            const canvas = qrContainer.querySelector('canvas');
            if (!canvas) {
                console.error('Canvas not found, retrying...');
                setTimeout(processQR, 100);
                return;
            }

            console.log('Canvas found:', canvas.width, 'x', canvas.height);

            // Make background transparent if needed
            if (isTransparentBg) {
                makeCanvasTransparent(canvas);
            }

            // Add logo if exists
            if (currentLogo) {
                console.log('Current logo exists, adding to QR...');
                addLogoToQR(canvas);
            } else {
                console.log('No logo to add');
            }
        };

        // Wait for QRCode library to finish rendering
        setTimeout(processQR, 300);

        downloadActions.classList.add('active');
        showToast('QR Code berhasil dibuat!', 'success');

        // Update stats
        totalGenerated++;
        localStorage.setItem('totalGenerated', totalGenerated);
    }



    function makeCanvasTransparent(canvas) {
        const ctx = canvas.getContext('2d');
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;

        // Make white pixels transparent
        for (let i = 0; i < data.length; i += 4) {
            // Check if pixel is white or near white
            if (data[i] > 240 && data[i + 1] > 240 && data[i + 2] > 240) {
                data[i + 3] = 0; // Set alpha to 0 (transparent)
            }
        }

        ctx.putImageData(imageData, 0, 0);
    }

    function downloadPNG() {
        const canvas = qrContainer.querySelector('canvas');
        if (!canvas) {
            showToast('Generate QR Code terlebih dahulu', 'error');
            return;
        }

        // HD proportional padding (5% of canvas size)
        const padding = Math.floor(canvas.width * 0.05);
        let extraHeight = 0;
        
        const newCanvas = document.createElement('canvas');
        newCanvas.width = canvas.width + padding * 2;
        newCanvas.height = canvas.height + padding * 2;

        const ctx = newCanvas.getContext('2d');
        
        // Enable high quality rendering
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        
        // Fill background
        if (!isTransparentBg) {
            ctx.fillStyle = currentBgColor;
            ctx.fillRect(0, 0, newCanvas.width, newCanvas.height);
        }
        
        ctx.drawImage(canvas, padding, padding);

        const link = document.createElement('a');
        link.download = `qrcode-hd-${Date.now()}.png`;
        link.href = newCanvas.toDataURL('image/png', 1.0); // Maximum quality
        link.click();
        
        totalDownloads++;
        localStorage.setItem('totalDownloads', totalDownloads);
        showToast('PNG HD berhasil didownload!', 'success');
    }



    function downloadSVG() {
        const canvas = qrContainer.querySelector('canvas');
        if (!canvas) return;

        const size = canvas.width;
        const ctx = canvas.getContext('2d');
        const imageData = ctx.getImageData(0, 0, size, size);
        
        let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">`;
        svg += `<rect width="100%" height="100%" fill="${currentBgColor}"/>`;
        
        const moduleSize = size / Math.sqrt(imageData.data.length / 4);
        for (let y = 0; y < size; y += moduleSize) {
            for (let x = 0; x < size; x += moduleSize) {
                const i = (Math.floor(y) * size + Math.floor(x)) * 4;
                if (imageData.data[i] < 128) {
                    svg += `<rect x="${x}" y="${y}" width="${moduleSize}" height="${moduleSize}" fill="${currentColor}"/>`;
                }
            }
        }
        svg += '</svg>';

        const blob = new Blob([svg], { type: 'image/svg+xml' });
        const link = document.createElement('a');
        link.download = `qrcode-s2m-${Date.now()}.svg`;
        link.href = URL.createObjectURL(blob);
        link.click();
        
        totalDownloads++;
        localStorage.setItem('totalDownloads', totalDownloads);
        showToast('SVG berhasil didownload!', 'success');
    }

    async function copyToClipboard() {
        const canvas = qrContainer.querySelector('canvas');
        if (!canvas) return;

        try {
            const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
            await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
            showToast('QR Code disalin ke clipboard!', 'success');
        } catch (err) {
            showToast('Gagal menyalin ke clipboard', 'error');
        }
    }

    async function shareQR() {
        const canvas = qrContainer.querySelector('canvas');
        if (!canvas) return;

        try {
            const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
            const file = new File([blob], 'qrcode.png', { type: 'image/png' });
            
            if (navigator.share && navigator.canShare({ files: [file] })) {
                await navigator.share({
                    files: [file],
                    title: 'QR Code - S2M Production'
                });
            } else {
                showToast('Share tidak didukung di browser ini', 'error');
            }
        } catch (err) {
            if (err.name !== 'AbortError') {
                showToast('Gagal membagikan QR Code', 'error');
            }
        }
    }

    function printQR() {
        const canvas = qrContainer.querySelector('canvas');
        if (!canvas) return;

        const printWindow = window.open('', '_blank');
        printWindow.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Print QR Code</title>
                <style>
                    body { display: flex; justify-content: center; align-items: center; min-height: 100vh; margin: 0; }
                    img { max-width: 80%; height: auto; }
                </style>
            </head>
            <body>
                <img src="${canvas.toDataURL('image/png')}" onload="window.print(); window.close();">
            </body>
            </html>
        `);
        printWindow.document.close();
    }

    function openFullscreen() {
        const canvas = qrContainer.querySelector('canvas');
        if (!canvas) return;
        modalQr.innerHTML = '';
        const img = document.createElement('img');
        img.src = canvas.toDataURL('image/png');
        img.style.maxWidth = '100%';
        img.style.maxHeight = '70vh';
        modalQr.appendChild(img);
        fullscreenModal.classList.add('active');
    }

    function closeFullscreen() {
        fullscreenModal.classList.remove('active');
    }

    // Scan QR Functions
    let videoStream = null;
    let scanAnimationId = null;
    let isScanning = false;

    function openScanModal() {
        document.getElementById('scan-modal').classList.add('active');
        document.getElementById('scan-result').innerHTML = '<p>Arahkan kamera ke QR Code</p>';
        document.getElementById('scan-result').classList.remove('success');
        startCamera();
        toggleSidebar(false);
    }

    function closeScanModal() {
        document.getElementById('scan-modal').classList.remove('active');
        stopCamera();
    }

    async function startCamera() {
        try {
            const video = document.getElementById('scan-video');
            videoStream = await navigator.mediaDevices.getUserMedia({ 
                video: { facingMode: 'environment' } 
            });
            video.srcObject = videoStream;
            video.setAttribute('playsinline', true);
            video.play();
            isScanning = true;
            requestAnimationFrame(scanQRCode);
        } catch (err) {
            document.getElementById('scan-result').innerHTML = '<p style="color:#ef4444;">Tidak dapat mengakses kamera. Pastikan izin kamera diaktifkan.</p>';
        }
    }

    function stopCamera() {
        isScanning = false;
        if (scanAnimationId) {
            cancelAnimationFrame(scanAnimationId);
            scanAnimationId = null;
        }
        if (videoStream) {
            videoStream.getTracks().forEach(track => track.stop());
            videoStream = null;
        }
        const video = document.getElementById('scan-video');
        if (video) {
            video.srcObject = null;
        }
    }

    function scanQRCode() {
        if (!isScanning) return;

        const video = document.getElementById('scan-video');
        if (video.readyState === video.HAVE_ENOUGH_DATA) {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            
            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const code = jsQR(imageData.data, imageData.width, imageData.height, {
                inversionAttempts: 'dontInvert'
            });

            if (code) {
                handleScanResult(code.data);
                return;
            }
        }
        scanAnimationId = requestAnimationFrame(scanQRCode);
    }

    function handleScanResult(data) {
        isScanning = false;
        const resultEl = document.getElementById('scan-result');
        resultEl.classList.add('success');
        
        // Check if it's a URL
        const isURL = /^https?:\/\//i.test(data);
        
        if (isURL) {
            resultEl.innerHTML = `
                <p style="color:#22c55e; font-weight:600; margin-bottom:8px;">✓ QR Code Terdeteksi!</p>
                <p style="word-break:break-all; margin-bottom:12px;">${data}</p>
                <div style="display:flex; gap:8px; justify-content:center; flex-wrap:wrap;">
                    <button class="btn btn-primary btn-sm" onclick="window.open('${data}', '_blank')">Buka Link</button>
                    <button class="btn btn-outline btn-sm" onclick="copyScannedText('${data}')">Copy</button>
                    <button class="btn btn-outline btn-sm" onclick="resetScanner()">Scan Lagi</button>
                </div>
            `;
        } else {
            resultEl.innerHTML = `
                <p style="color:#22c55e; font-weight:600; margin-bottom:8px;">✓ QR Code Terdeteksi!</p>
                <p style="word-break:break-all; margin-bottom:12px;">${data}</p>
                <div style="display:flex; gap:8px; justify-content:center; flex-wrap:wrap;">
                    <button class="btn btn-outline btn-sm" onclick="copyScannedText('${data.replace(/'/g, "\\'")}')">Copy Teks</button>
                    <button class="btn btn-outline btn-sm" onclick="resetScanner()">Scan Lagi</button>
                </div>
            `;
        }
        
        showToast('QR Code berhasil di-scan!', 'success');
    }

    // Global functions for scan result buttons
    window.copyScannedText = function(text) {
        navigator.clipboard.writeText(text).then(() => {
            showToast('Teks berhasil disalin!', 'success');
        }).catch(() => {
            showToast('Gagal menyalin teks', 'error');
        });
    };

    window.resetScanner = function() {
        document.getElementById('scan-result').innerHTML = '<p>Arahkan kamera ke QR Code</p>';
        document.getElementById('scan-result').classList.remove('success');
        isScanning = true;
        requestAnimationFrame(scanQRCode);
    };

    function handleQRUpload(e) {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = function(event) {
            const img = new Image();
            img.onload = function() {
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                canvas.width = img.width;
                canvas.height = img.height;
                ctx.drawImage(img, 0, 0);
                
                const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                const code = jsQR(imageData.data, imageData.width, imageData.height, {
                    inversionAttempts: 'dontInvert'
                });

                if (code) {
                    stopCamera();
                    handleScanResult(code.data);
                } else {
                    showToast('QR Code tidak ditemukan dalam gambar', 'error');
                }
            };
            img.src = event.target.result;
        };
        reader.readAsDataURL(file);
        e.target.value = '';
    }

    // Bulk Generate Functions
    function openBulkModal() {
        document.getElementById('bulk-modal').classList.add('active');
        toggleSidebar(false);
    }

    function closeBulkModal() {
        document.getElementById('bulk-modal').classList.remove('active');
    }

    async function startBulkGenerate() {
        const input = document.getElementById('bulk-input').value.trim();
        if (!input) {
            showToast('Masukkan data terlebih dahulu', 'error');
            return;
        }

        const lines = input.split('\n').filter(line => line.trim());
        if (lines.length === 0) {
            showToast('Tidak ada data valid', 'error');
            return;
        }

        const progressEl = document.getElementById('bulk-progress');
        const progressFill = document.getElementById('bulk-progress-fill');
        const progressText = document.getElementById('bulk-progress-text');
        const downloadZip = document.getElementById('bulk-download-zip').checked;

        progressEl.classList.add('active');
        
        const qrImages = [];
        
        for (let i = 0; i < lines.length; i++) {
            const data = lines[i].trim();
            
            // Create temporary container
            const tempContainer = document.createElement('div');
            tempContainer.style.position = 'absolute';
            tempContainer.style.left = '-9999px';
            document.body.appendChild(tempContainer);

            new QRCode(tempContainer, {
                text: data,
                width: currentSize,
                height: currentSize,
                colorDark: currentColor,
                colorLight: currentBgColor,
                correctLevel: QRCode.CorrectLevel.H
            });

            await new Promise(resolve => setTimeout(resolve, 100));

            const canvas = tempContainer.querySelector('canvas');
            if (canvas) {
                qrImages.push({
                    name: `qrcode-${i + 1}.png`,
                    data: canvas.toDataURL('image/png').split(',')[1]
                });
            }

            document.body.removeChild(tempContainer);

            // Update progress
            const progress = ((i + 1) / lines.length) * 100;
            progressFill.style.width = `${progress}%`;
            progressText.textContent = `${i + 1}/${lines.length}`;
        }

        // Download
        if (downloadZip && typeof JSZip !== 'undefined') {
            const zip = new JSZip();
            qrImages.forEach(img => {
                zip.file(img.name, img.data, { base64: true });
            });
            
            const content = await zip.generateAsync({ type: 'blob' });
            const link = document.createElement('a');
            link.download = `qrcodes-bulk-${Date.now()}.zip`;
            link.href = URL.createObjectURL(content);
            link.click();
        } else {
            // Download individually
            qrImages.forEach((img, i) => {
                setTimeout(() => {
                    const link = document.createElement('a');
                    link.download = img.name;
                    link.href = `data:image/png;base64,${img.data}`;
                    link.click();
                }, i * 200);
            });
        }

        showToast(`${qrImages.length} QR Code berhasil dibuat!`, 'success');
        progressEl.classList.remove('active');
        progressFill.style.width = '0%';
        
        // Update stats
        totalGenerated += qrImages.length;
        localStorage.setItem('totalGenerated', totalGenerated);
    }

    // Shortcuts Modal
    function openShortcutsModal() {
        document.getElementById('shortcuts-modal').classList.add('active');
    }

    function closeShortcutsModal() {
        document.getElementById('shortcuts-modal').classList.remove('active');
    }

    function showToast(message, type = 'success') {
        const toast = document.getElementById('toast');
        const toastMessage = toast.querySelector('.toast-message');
        toast.className = `toast ${type}`;
        toastMessage.textContent = message;
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 3000);
    }

    // Logo Functions
    function handleLogoUpload(e) {
        const file = e.target.files[0];
        if (!file) return;

        console.log('Logo file selected:', file.name, file.type, file.size);

        const reader = new FileReader();
        reader.onload = function(event) {
            currentLogo = event.target.result;
            console.log('Logo loaded, data URL length:', currentLogo.length);
            console.log('Logo data URL preview:', currentLogo.substring(0, 100));
            document.getElementById('logo-btn-text').textContent = file.name.substring(0, 15) + '...';
            document.getElementById('remove-logo-btn').style.display = 'flex';
            showToast('Logo berhasil ditambahkan!', 'success');
        };
        reader.onerror = function(e) {
            console.error('Error reading file:', e);
            showToast('Gagal membaca file logo', 'error');
        };
        reader.readAsDataURL(file);
    }

    function removeLogo() {
        currentLogo = null;
        document.getElementById('logo-btn-text').textContent = 'Pilih Logo';
        document.getElementById('remove-logo-btn').style.display = 'none';
        document.getElementById('qr-logo-input').value = '';
        showToast('Logo dihapus', 'success');
    }



    // PDF Download
    async function downloadPDF() {
        const canvas = qrContainer.querySelector('canvas');
        if (!canvas) {
            showToast('Generate QR Code terlebih dahulu', 'error');
            return;
        }

        try {
            const { jsPDF } = window.jspdf;
            const pdf = new jsPDF({
                orientation: 'portrait',
                unit: 'mm',
                format: 'a4'
            });

            const imgData = canvas.toDataURL('image/png');
            const pageWidth = pdf.internal.pageSize.getWidth();
            const pageHeight = pdf.internal.pageSize.getHeight();
            
            // Center QR Code
            const qrSize = 80;
            const x = (pageWidth - qrSize) / 2;
            const y = (pageHeight - qrSize) / 2 - 20;

            // Add title
            pdf.setFontSize(20);
            pdf.setFont('helvetica', 'bold');
            pdf.text('QR Code', pageWidth / 2, 30, { align: 'center' });

            // Add QR Code
            pdf.addImage(imgData, 'PNG', x, y, qrSize, qrSize);

            // Add footer
            pdf.setFontSize(10);
            pdf.setFont('helvetica', 'normal');
            pdf.setTextColor(128);
            pdf.text('Generated by QR Generator Pro - S2M Production', pageWidth / 2, pageHeight - 20, { align: 'center' });

            pdf.save(`qrcode-s2m-${Date.now()}.pdf`);
            
            totalDownloads++;
            localStorage.setItem('totalDownloads', totalDownloads);
            showToast('PDF berhasil didownload!', 'success');
        } catch (err) {
            showToast('Gagal membuat PDF', 'error');
            console.error(err);
        }
    }

    // Add logo to QR Code after generation (HD Quality - Clean Square Style)
    function addLogoToQR(canvas, callback) {
        if (!currentLogo) {
            console.log('No currentLogo set');
            if (callback) callback();
            return;
        }

        if (!canvas) {
            canvas = qrContainer.querySelector('canvas');
        }
        if (!canvas) {
            console.log('No canvas found');
            if (callback) callback();
            return;
        }

        console.log('Adding logo to canvas:', canvas.width, 'x', canvas.height);
        console.log('Logo data:', currentLogo.substring(0, 50) + '...');

        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        
        // Enable image smoothing for HD quality
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        
        const logoImg = new Image();
        
        logoImg.onload = function() {
            console.log('Logo image loaded successfully');
            try {
                // Logo size is 20% of QR code canvas
                const logoSize = Math.floor(canvas.width * 0.20);
                const logoX = Math.floor((canvas.width - logoSize) / 2);
                const logoY = Math.floor((canvas.height - logoSize) / 2);

                console.log('Drawing logo at:', logoX, logoY, 'size:', logoSize);

                // Small padding for clean look
                const padding = Math.floor(canvas.width * 0.01);
                const bgX = logoX - padding;
                const bgY = logoY - padding;
                const bgSize = logoSize + padding * 2;
                
                // Use the current background color for natural blend
                const bgColor = isTransparentBg ? '#ffffff' : currentBgColor;
                ctx.fillStyle = bgColor;
                
                // Draw clean square background (no border, just fill)
                ctx.fillRect(bgX, bgY, bgSize, bgSize);

                // Draw logo
                ctx.drawImage(logoImg, logoX, logoY, logoSize, logoSize);
                
                console.log('Logo drawn successfully');
            } catch (err) {
                console.error('Error drawing logo:', err);
            }

            if (callback) callback();
        };
        
        logoImg.onerror = function(e) {
            console.error('Failed to load logo:', e);
            showToast('Gagal memuat logo', 'error');
            if (callback) callback();
        };
        
        logoImg.src = currentLogo;
    }

    // Confetti effect
    function showConfetti() {
        const colors = ['#3b82f6', '#f97316', '#22c55e', '#ef4444', '#8b5cf6'];
        for (let i = 0; i < 20; i++) {
            setTimeout(() => {
                const particle = document.createElement('div');
                particle.className = 'confetti-particle';
                particle.style.left = Math.random() * window.innerWidth + 'px';
                particle.style.top = window.innerHeight + 'px';
                particle.style.background = colors[Math.floor(Math.random() * colors.length)];
                particle.style.borderRadius = Math.random() > 0.5 ? '50%' : '0';
                document.body.appendChild(particle);
                setTimeout(() => particle.remove(), 1000);
            }, i * 50);
        }
    }
});
