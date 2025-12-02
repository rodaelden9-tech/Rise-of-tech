// Site-wide interaction helpers
(function(){
    const SIDEBAR_WIDTH = '250px';

    // Sidebar controls
    function openNav(){
        document.getElementById('sidebar').style.width = SIDEBAR_WIDTH;
    }
    function closeNav(){
        document.getElementById('sidebar').style.width = '0';
    }

    // Dark mode with localStorage persistence
    function setDarkMode(enabled){
        document.body.classList.toggle('dark-mode', !!enabled);
        const status = document.getElementById('mode-status');
        if(status) status.textContent = enabled ? 'ON' : 'OFF';
        try{ localStorage.setItem('site-dark-mode', enabled ? '1' : '0'); }catch(e){}
    }
    function toggleDarkMode(){
        const enabled = !document.body.classList.contains('dark-mode');
        setDarkMode(enabled);
    }

    // Smooth scroll for in-page anchors
    function initSmoothScroll(){
        document.querySelectorAll('a[href^="#"]').forEach(a=>{
            a.addEventListener('click', function(e){
                const targetId = this.getAttribute('href').slice(1);
                const target = document.getElementById(targetId);
                if(target){
                    e.preventDefault();
                    target.scrollIntoView({behavior:'smooth', block:'start'});
                }
            });
        });
    }

    // Lazy-load: add loading="lazy" to images without it
    function initLazyLoading(){
        document.querySelectorAll('img').forEach(img=>{
            if(!img.hasAttribute('loading')) img.setAttribute('loading','lazy');
        });
    }

    // Lightbox for gallery images
    let lightbox = null;
    let lightboxImg = null;
    let currentGallery = [];
    let currentIndex = -1;

    function createLightbox(){
        if(lightbox) return;
        lightbox = document.createElement('div');
        lightbox.className = 'lv-lightbox';
        lightbox.innerHTML = `
            <button class="lv-close" aria-label="Close">&times;</button>
            <button class="lv-prev" aria-label="Previous">\u25C0</button>
            <div class="lv-stage"><img src="" alt="" /></div>
            <button class="lv-next" aria-label="Next">\u25B6</button>
        `;
        document.body.appendChild(lightbox);
        lightboxImg = lightbox.querySelector('.lv-stage img');

        lightbox.querySelector('.lv-close').addEventListener('click', closeLightbox);
        lightbox.querySelector('.lv-prev').addEventListener('click', ()=>navigateLightbox(-1));
        lightbox.querySelector('.lv-next').addEventListener('click', ()=>navigateLightbox(1));
        lightbox.addEventListener('click', function(e){ if(e.target === lightbox) closeLightbox(); });

        document.addEventListener('keydown', function(e){
            if(!lightbox || lightbox.classList.contains('hidden')) return;
            if(e.key === 'Escape') closeLightbox();
            if(e.key === 'ArrowLeft') navigateLightbox(-1);
            if(e.key === 'ArrowRight') navigateLightbox(1);
        });
    }

    function openLightbox(index){
        if(!currentGallery.length) return;
        createLightbox();
        currentIndex = index;
        updateLightboxImage();
        lightbox.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    }
    function closeLightbox(){
        if(!lightbox) return;
        lightbox.classList.add('hidden');
        document.body.style.overflow = '';
    }
    function navigateLightbox(delta){
        if(!currentGallery.length) return;
        currentIndex = (currentIndex + delta + currentGallery.length) % currentGallery.length;
        updateLightboxImage();
    }
    function updateLightboxImage(){
        if(currentIndex < 0 || currentIndex >= currentGallery.length) return;
        const item = currentGallery[currentIndex];
        lightboxImg.src = item.src;
        lightboxImg.alt = item.alt || ''; 
    }

    function initGalleryLightbox(){
        const galleryImgs = Array.from(document.querySelectorAll('.image-gallery .gallery-image'));
        if(!galleryImgs.length) return;
        currentGallery = galleryImgs.map(img => ({src: img.src, alt: img.alt}));
        galleryImgs.forEach((img, idx)=>{
            img.style.cursor = 'zoom-in';
            img.addEventListener('click', function(){ openLightbox(idx); });
        });
    }

    // Initialization
    function init(){
        // expose some functions for inline handlers if needed
        window.openNav = openNav;
        window.closeNav = closeNav;
        window.toggleDarkMode = toggleDarkMode;

        // restore dark mode
        try{
            const saved = localStorage.getItem('site-dark-mode');
            setDarkMode(saved === '1');
        }catch(e){ }

        initSmoothScroll();
        initLazyLoading();
        initGalleryLightbox();
    }

    // add lightbox styles
    function injectLightboxStyles(){
        const css = `
.lv-lightbox{position:fixed;inset:0;background:rgba(1,6,12,0.85);display:flex;align-items:center;justify-content:center;z-index:1200}
.lv-lightbox.hidden{display:none}
.lv-stage{max-width:95%;max-height:85%;display:flex;align-items:center;justify-content:center}
.lv-stage img{max-width:100%;max-height:100%;border-radius:8px;box-shadow:0 18px 60px rgba(0,0,0,0.7)}
.lv-close, .lv-prev, .lv-next{position:fixed;background:transparent;border:1px solid rgba(255,255,255,0.06);color:var(--text);padding:8px 12px;border-radius:8px;cursor:pointer}
.lv-close{top:20px;right:22px;font-size:28px}
.lv-prev{left:24px;top:50%;transform:translateY(-50%);font-size:20px}
.lv-next{right:24px;top:50%;transform:translateY(-50%);font-size:20px}
@media (max-width:700px){.lv-prev,.lv-next{display:none}}
        `;
        const s = document.createElement('style'); s.textContent = css; document.head.appendChild(s);
    }

    // Run on DOM ready
    if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ()=>{ injectLightboxStyles(); init(); });
    else { injectLightboxStyles(); init(); }
})();
