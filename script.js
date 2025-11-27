// Sabhi markers ko select karein
const markers = document.querySelectorAll('.bar-marker');

// State Variables
let ldlMovedUp = false;
let tgMovedUp = false; 
let hdlMovedUp = false;

// Elements ke references
const badgeEl = document.querySelector('.impact-badge');
const tgOverlayEl = document.querySelector('.mace-overlay');
const hdlOverlayEl = document.querySelector('.mace-overlay-5');
const ldlOverlayEl = document.querySelector('.mace-overlay-ldl'); 

// --- CONFIGURATION ---
const offset = 10; // 10px gap from Top AND Bottom

markers.forEach(marker => {
    // Mouse (Desktop)
    marker.addEventListener('mousedown', (e) => startDrag(e, marker));
    
    // Touch (Mobile)
    marker.addEventListener('touchstart', (e) => startDrag(e, marker));
});

function startDrag(e, marker) {
    e.preventDefault(); 

    const container = marker.parentElement;
    const containerRect = container.getBoundingClientRect();
    const containerHeight = container.offsetHeight;
    const markerHeight = marker.offsetHeight;

    function onMove(event) {
        let clientY;
        if (event.type.includes('touch')) {
            clientY = event.touches[0].clientY;
        } else {
            clientY = event.clientY;
        }

        let newBottom = containerRect.bottom - clientY;
        const maxMove = containerHeight - markerHeight;
        
        // Bottom limit: offset (10px)
        if (newBottom < offset) newBottom = offset;
        // Top limit: maxMove - offset
        if (newBottom > (maxMove - offset)) newBottom = maxMove - offset;

        // 1. Current Marker ko move karein
        marker.style.bottom = newBottom + 'px';
        
        // 2. Baki ke markers ko neeche bhejein (Radio Button Logic)
        markers.forEach(otherMarker => {
            if (otherMarker !== marker) {
                otherMarker.style.bottom = offset + 'px'; // Unhe offset (10px) pe bhej do
            }
        });

        // --- Percentage Calculation ---
        let clickableRange = maxMove - (offset * 2); // Total playable area
        let currentPosition = newBottom - offset;    // Position relative to bottom offset
        
        let percentage = (currentPosition / clickableRange) * 100;

        // Safety clamp
        if (percentage < 0) percentage = 0;
        if (percentage > 100) percentage = 100;

        // =========================================================
        // CASE 1: LDL Marker (Pink)
        // =========================================================
        if (marker.classList.contains('ldl-bg')) {
            
            // Flags reset
            tgMovedUp = false;
            hdlMovedUp = false;

            // Dusre Texts hata do
            if(tgOverlayEl) tgOverlayEl.classList.remove('visible');
            if(hdlOverlayEl) hdlOverlayEl.classList.remove('visible');

            // Heart Fill Logic
            let maxHeartFill = 15;
            let visualFillPercent = (percentage / 100) * maxHeartFill;
            updateHeartFill(visualFillPercent, percentage); // Note: Passing percentage too

            // Badge Logic
            if (percentage > 10) {
                ldlMovedUp = true;
                if (badgeEl) badgeEl.classList.remove('visible');
            }
            if (percentage < 2 && ldlMovedUp === true) {
                if (badgeEl) badgeEl.classList.add('visible');
            }

            // Text Visibility
            if (percentage > 95) {
                 if (ldlOverlayEl) ldlOverlayEl.classList.add('visible');
            } else {
                 if (ldlOverlayEl) ldlOverlayEl.classList.remove('visible');
            }
        }
        
        // =========================================================
        // CASE 2: TG Marker (Orange)
        // =========================================================
        else if (marker.classList.contains('tg-bg')) {
            
            // Flags reset
            ldlMovedUp = false;
            hdlMovedUp = false;

            // Dusre Texts hata do
            if(hdlOverlayEl) hdlOverlayEl.classList.remove('visible');
            if(ldlOverlayEl) ldlOverlayEl.classList.remove('visible');

            // Heart Fill Logic
            let maxHeartFill = 20; 
            let visualFillPercent = (percentage / 100) * maxHeartFill;
            updateHeartFill(visualFillPercent, percentage);

            // Badge & Text Logic
            if (percentage > 95) {
                if (tgOverlayEl) tgOverlayEl.classList.add('visible'); 
                if (badgeEl) badgeEl.classList.add('visible');        
            } 
            else {
                if (tgOverlayEl) tgOverlayEl.classList.remove('visible');
            }

            if (percentage < 2) {
                if (badgeEl) badgeEl.classList.remove('visible');
            }
        }

        // =========================================================
        // CASE 3: Non-HDL Marker (Green)
        // =========================================================
        else if (marker.classList.contains('hdl-bg')) {
            
            // Flags reset
            ldlMovedUp = false;
            tgMovedUp = false;

            // Conflict remove
            if(tgOverlayEl) tgOverlayEl.classList.remove('visible');
            if(ldlOverlayEl) ldlOverlayEl.classList.remove('visible');

            // Badge Logic
            if (percentage > 10) {
                hdlMovedUp = true;
                if (badgeEl) badgeEl.classList.remove('visible'); 
            }
            if (percentage < 2 && hdlMovedUp === true) {
                hdlMovedUp = false;
            }

            // Heart Fill Logic
            let maxHeartFill = 33; 
            let visualFillPercent = (percentage / 100) * maxHeartFill;
            updateHeartFill(visualFillPercent, percentage);

            // Show HDL Overlay
            if (percentage > 95) {
                if (hdlOverlayEl) hdlOverlayEl.classList.add('visible');
            } else {
                if (hdlOverlayEl) hdlOverlayEl.classList.remove('visible');
            }
        }
    }

    // --- LOGICAL UPDATE FUNCTION ---
    function updateHeartFill(fillPercent, rawPercentage) {
        const heartOverlay = document.querySelector('.heart-fill-overlay');
        if (heartOverlay) {
            // 1. Height update karo (Wave + Solid)
            heartOverlay.style.setProperty('--fill-percent', fillPercent + '%');
            
            // 2. LOGIC: Agar user ne marker uthaya hi nahi (approx 0%), to pani gayab.
            // Agar marker utha liya (approx > 1%), to pani dikhao.
            // Yeh "Jugad" nahi, state management hai: Empty vs Filled.
            if (rawPercentage <= 1) {
                heartOverlay.style.opacity = '0';
            } else {
                heartOverlay.style.opacity = '1';
            }
        }
    }

    function stopDrag() {
        document.removeEventListener('mousemove', onMove);
        document.removeEventListener('mouseup', stopDrag);
        document.removeEventListener('touchmove', onMove);
        document.removeEventListener('touchend', stopDrag);
    }

    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', stopDrag);
    document.addEventListener('touchmove', onMove, { passive: false });
    document.addEventListener('touchend', stopDrag);
}