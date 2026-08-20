// ==========================================
// 👑 FAOUZI NEXUS: CORE LOGIC & AUTO-HEAL
// ==========================================

// 1. AUTO-HEALING WATCHDOG
window.addEventListener('error', async function(e) {
    console.error("[CRITICAL FAILURE DETECTED]:", e.message);
    const statusEl = document.getElementById('status');
    if(statusEl) statusEl.innerHTML = "<span style='color:#ff0055'>Crash Detected. Initiating Auto-Heal...</span>";
    
    try {
        const cacheKeys = await caches.keys();
        await Promise.all(cacheKeys.map(key => caches.delete(key)));
        console.log("[AUTO-HEAL]: Corrupt Cache Purged. Restarting Engine...");
        setTimeout(() => window.location.reload(true), 2000);
    } catch (err) {
        console.error("Auto-Heal failed.");
    }
});

// 2. REGISTER SERVICE WORKER
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('sw.js')
            .then(reg => console.log("[NEXUS SERVICE WORKER]: Active at scope:", reg.scope))
            .catch(err => console.error("SW Registration failed:", err));
    });
}

// 3. SECURE DATABASE CONNECTION (Supabase Edge DB)
// Replace with your actual Supabase URL and Key when ready
const SUPABASE_URL = 'https://YOUR_PROJECT_ID.supabase.co';
const SUPABASE_ANON_KEY = 'YOUR_ANON_KEY';

let requestCount = 0;
const MAX_REQUESTS = 10; 

async function initDatabase() {
    if (requestCount >= MAX_REQUESTS) {
        document.getElementById('data-container').innerHTML = "<span class='error-log'>[FIREWALL ACTIVATED]: Request limit exceeded.</span>";
        return;
    }
    requestCount++;

    try {
        // Mock connection handling if keys are default
        if (SUPABASE_URL.includes('YOUR_PROJECT_ID')) {
            document.getElementById('db-status').innerHTML = "<span style='color:#ffd700'>Standby (Waiting for API Keys)</span>";
            document.getElementById('data-container').innerHTML = "<pre>System is ready. Awaiting Supabase credentials in app.js.</pre>";
            return;
        }

        const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
        const { data, error } = await supabase.from('nexus_logs').select('*').limit(5);
        
        if (error) throw error;

        document.getElementById('db-status').innerHTML = "<span style='color:#0f0'>Connected (Encrypted)</span>";
        document.getElementById('data-container').innerHTML = `<pre>${JSON.stringify(data, null, 2)}</pre>`;
        
    } catch (error) {
        document.getElementById('db-status').innerHTML = "<span style='color:#ff0055'>Connection Failed</span>";
        console.warn("Database connection issue. Check keys or network.");
    }
}

// 4. BACKGROUND 3D ANIMATION (Lightweight)
function init3DBackground() {
    if(typeof THREE === 'undefined') return;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth/window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    document.getElementById('webgl-container').appendChild(renderer.domElement);

    const geo = new THREE.BufferGeometry();
    const count = 500;
    const pos = new Float32Array(count * 3);
    for(let i=0; i<count*3; i++) pos[i] = (Math.random()-0.5)*10;
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    
    const mat = new THREE.PointsMaterial({ size: 0.02, color: 0x00f2ff, transparent: true, opacity: 0.5 });
    const points = new THREE.Points(geo, mat);
    scene.add(points);
    camera.position.z = 3;

    function animate() {
        requestAnimationFrame(animate);
        points.rotation.y += 0.001;
        points.rotation.x += 0.0005;
        renderer.render(scene, camera);
    }
    animate();
}

// Execute
init3DBackground();
initDatabase();
