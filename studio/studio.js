async function persistProfiles() {

    await window.api.saveProfile({
        profiles,
        activeProfileId: activeProfile.id
    });
}        let activeLayer = 0; let editingKey = { r: 0, c: 0 }; let editingThumb = 0;
        
        const k = (val) => ({ type: 'std', val: val, mod: { ctrl: false, shift: false, alt: false, meta: false } });
        const m = (val, c=false, s=false, a=false, me=false) => ({ type: 'macro', val: val, mod: { ctrl: c, shift: s, alt: a, meta: me } });

        const defaultProfile = {
            id: crypto.randomUUID(),
            name: "Basic Typing (ETAOIN)",
            matrix: [
                [[k('E'), k('T'), k('A'), k('O')], [k('I'), k('N'), k('S'), k('H')], [k('R'), k('D'), k('L'), k('U')], [k('.'), k('SPACE'), k('BACKSPACE'), k('ENTER')]],
                [[k('P'), k('F'), k('M'), k('Y')], [k('G'), k('B'), k('V'), k('K')], [k('J'), k('X'), k('Q'), k('Z')], [k('C'), k('W'), k(','), k('?')]],
                [[k('7'), k('8'), k('9'), k('/')], [k('4'), k('5'), k('6'), k('*')], [k('1'), k('2'), k('3'), k('-')], [k('0'), k('.'), k('='), k('+')]],
                [[k('HOME'), k('UP'), k('END'), k('PGUP')], [k('LEFT'), k('DOWN'), k('RIGHT'), k('PGDN')], [m('C', true), m('V', true), m('C', true, true), m('V', true, true)], [m('Z', true), m('META', false, false, false, true), k('DEL'), k('INSERT')]]
            ],
            thumbs: [
                { type: 'locked', label: 'SHIFT / CAPS', code: 250 },
                { type: 'hold', label: 'L2 (Hold)', code: 201 },
                { type: 'hold', label: 'L3 (Hold)', code: 202 },
                { type: 'hold', label: 'L4 (Hold)', code: 203 }
            ]
        };

        let profiles = [defaultProfile];
        let activeProfile = profiles[0];

        function logConsole(msg) {
            const el = document.getElementById('console');
            el.innerHTML += `<br>> ${msg}`;
            el.scrollTop = el.scrollHeight;
        }

        function updateProfileDropdown() {

            const select = document.getElementById("profileSelect");


            select.innerHTML = "";

            profiles.forEach((p, index) => {

                const opt = document.createElement("option");

                opt.value = index;
                opt.innerText = p.name;

                select.appendChild(opt);
            });

            select.value = String(profiles.indexOf(activeProfile));

            select.blur();
        }

        function changeProfile(index) {
            activeProfile = profiles[index];
            switchLayer(0); logConsole(`Switched Profile: ${activeProfile.name}`);persistProfiles();
            setTimeout(() => {
                document.getElementById("profileSelect").blur();
            }, 0);
        }

        function deleteCurrentProfile() {

            if (profiles.length === 1) {

                alert("At least one profile must exist.");

                return;
            }

            const currentIndex = profiles.findIndex(
                p => p.id === activeProfile.id
            );
            //
            //if (!confirm(`Delete profile "${activeProfile.name}"?`)) {
            //    return;
            //}

            profiles.splice(currentIndex, 1);

            activeProfile = profiles[0];

            updateProfileDropdown();

            const select = document.getElementById("profileSelect");

            select.value = "0";
            
            select.blur();

            switchLayer(0);

            persistProfiles();

            logConsole(`Deleted profile.`);
            
            setTimeout(() => {
                
                window.api.focusWindow();
            }, 50);
        }

        function createNewProfile() {

    const name = `Workspace ${profiles.length + 1}`;

    let blankMatrix = [];

    for (let l = 0; l < 4; l++) {

        let layer = [];

        for (let r = 0; r < 4; r++) {

            let row = [];

            for (let c = 0; c < 4; c++) {
                row.push(k(''));
            }

            layer.push(row);
        }

        blankMatrix.push(layer);
    }

    const newProf = {

        id: crypto.randomUUID(),

        name: name,

        matrix: blankMatrix,

        thumbs: [
            { type: 'locked', label: 'SHIFT / CAPS', code: 250 },
            { type: 'hold', label: 'L2 (Hold)', code: 201 },
            { type: 'hold', label: 'L3 (Hold)', code: 202 },
            { type: 'hold', label: 'L4 (Hold)', code: 203 }
        ]
    };

    profiles.push(newProf);

    activeProfile = newProf;

    updateProfileDropdown();

    switchLayer(0);

    persistProfiles();

    logConsole(`Created profile: ${name}`);
}

        function getDisplayLabel(obj) {
            if (obj.type === 'std') return obj.val;
            let l = []; if (obj.mod.ctrl) l.push('CTRL'); if (obj.mod.shift) l.push('SHFT'); if (obj.mod.alt) l.push('ALT'); if (obj.mod.meta) l.push('WIN'); l.push(obj.val); return l.join('+');
        }

        function switchLayer(lIdx) {
            activeLayer = lIdx;

            //console.log("Switching HUD to layer", lIdx);

            renderMatrix(); 
            renderThumbs();
            
             window.api.updateHud({
                layer: activeLayer,
                profile: activeProfile
            })
            .then(() => {
                //console.log("HUD update sent:", activeLayer);
            })
            .catch((err) => {
                console.error("HUD update failed:", err);
            });
            for (let i = 0; i < 4; i++) {
                let tab = document.getElementById(`tab-${i}`);
                if (i === activeLayer) tab.className = `px-5 py-2 rounded-lg text-sm font-bold shadow-md transition-all text-white ${i===0?'bg-emerald-600':'bg-blue-600'}`;
                else tab.className = "px-5 py-2 rounded-lg text-sm font-semibold transition-all text-zinc-500 hover:text-white hover:bg-zinc-800 bg-transparent";
            }
            
        }

        function renderMatrix() {
            const grid = document.getElementById('matrix-grid'); grid.innerHTML = '';
            document.getElementById('keyboard-container').classList.remove('layer-fade');
            void document.getElementById('keyboard-container').offsetWidth; 
            document.getElementById('keyboard-container').classList.add('layer-fade');

            for (let r = 0; r < 4; r++) {
                for (let c = 0; c < 4; c++) {
                    let obj = activeProfile.matrix[activeLayer][r][c];
                    let keyDiv = document.createElement('div');
                    let display = getDisplayLabel(obj);
                    let textSize = display.length > 4 ? 'text-[10px]' : 'text-lg';
                    
                    keyDiv.className = `keycap flex flex-col items-center justify-center w-[72px] h-[72px] rounded-xl font-bold cursor-pointer select-none text-center p-2 ${obj.type==='macro'?'keycap-macro text-fuchsia-300':'text-zinc-200'} ${textSize}`;
                    keyDiv.innerText = display;
                    keyDiv.onclick = () => openModal(r, c);
                    grid.appendChild(keyDiv);
                }
            }
        }

        function renderThumbs() {
            const grid = document.getElementById('thumb-grid'); grid.innerHTML = '';
            for (let i = 0; i < 4; i++) {
                let t = activeProfile.thumbs[i];
                let keyDiv = document.createElement('div');
                let colorClass = i === 0 ? "text-emerald-400 border-emerald-900/50 box-shadow-emerald" : t.type === 'toggle' ? "text-fuchsia-400 border-fuchsia-900/50" : "text-blue-400 border-blue-900/50";
                
                keyDiv.className = `keycap flex flex-col items-center justify-center w-[120px] h-[72px] rounded-xl font-bold select-none text-center text-xs tracking-wide ${colorClass}`;
                keyDiv.innerText = t.label;
                if(i !== 0) { keyDiv.classList.add('cursor-pointer'); keyDiv.onclick = () => openThumbModal(i); }
                grid.appendChild(keyDiv);
            }
        }

        function openModal(r, c) {
            editingKey = { r, c }; let obj = activeProfile.matrix[activeLayer][r][c];
            document.getElementById('modalLayerNum').innerText = activeLayer + 1;
            document.getElementById('modalRowNum').innerText = r; document.getElementById('modalColNum').innerText = c;
            document.querySelector(`input[name="keyType"][value="${obj.type}"]`).checked = true;
            document.getElementById('modCtrl').checked = obj.mod.ctrl; document.getElementById('modShift').checked = obj.mod.shift;
            document.getElementById('modAlt').checked = obj.mod.alt; document.getElementById('modMeta').checked = obj.mod.meta;
            document.getElementById('keyValue').value = obj.val;
            toggleModalMode(); document.getElementById('configModal').classList.remove('hidden'); document.getElementById('keyValue').focus();
        }

        function closeModal() { document.getElementById('configModal').classList.add('hidden'); }
        function toggleModalMode() { document.getElementById('modifierSection').style.display = document.querySelector('input[name="keyType"]:checked').value === 'macro' ? 'block' : 'none'; }
        
        function saveKeyConfig() {
            const isM = document.querySelector('input[name="keyType"]:checked').value === 'macro';
            activeProfile.matrix[activeLayer][editingKey.r][editingKey.c] = {
                type: isM ? 'macro' : 'std', val: document.getElementById('keyValue').value.trim().toUpperCase(),
                mod: { ctrl: isM ? document.getElementById('modCtrl').checked : false, shift: isM ? document.getElementById('modShift').checked : false, alt: isM ? document.getElementById('modAlt').checked : false, meta: isM ? document.getElementById('modMeta').checked : false }
            };
            closeModal(); renderMatrix();persistProfiles();
        }

        function openThumbModal(i) {
            editingThumb = i;
            let current = activeProfile.thumbs[i].type;
            document.querySelector(`input[name="thumbType"][value="${current}"]`).checked = true;
            document.getElementById('thumbModal').classList.remove('hidden');
        }

        function saveThumbBehavior() {
            let choice = document.querySelector('input[name="thumbType"]:checked').value;
            activeProfile.thumbs[editingThumb] = {
                type: choice,
                label: `L${editingThumb + 1} (${choice === 'toggle' ? 'Toggle' : 'Hold'})`,
                code: choice === 'toggle' ? (210 + editingThumb) : (200 + editingThumb)
            };
            document.getElementById('thumbModal').classList.add('hidden');
            renderThumbs(); logConsole(`Thumb ${editingThumb} behavior updated to ${choice.toUpperCase()}.`);persistProfiles();
        }

        function exportProfile() {
            const a = document.createElement('a');
            a.href = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(activeProfile, null, 2));
            a.download = `${activeProfile.name.replace(/\s+/g, '_')}_workspace.json`; a.click();
        }

        function importProfile(e) {
            const file = e.target.files[0]; if (!file) return; const reader = new FileReader();
            reader.onload = (ev) => { try { let imp = JSON.parse(ev.target.result); profiles.push(imp); activeProfile = imp; updateProfileDropdown(); switchLayer(0); } catch(err){} };
            reader.readAsText(file);
        }

        // CONNECT BUTTON - WITH CORRECT STREAM PIPELINE
        document.getElementById('connectBtn').addEventListener('click', async () => {

    try {

        await window.api.connectSerial();

        document.getElementById('statusIndicator')
            .classList.replace('bg-zinc-900', 'bg-emerald-900/30');

        document.getElementById('statusIndicator')
            .classList.replace('border-zinc-800', 'border-emerald-500');

        document.getElementById('connectBtn').innerText = "UART Synced";

        const compileBtn = document.getElementById('compileBtn');

        compileBtn.disabled = false;

        compileBtn.classList.remove(
            'opacity-50',
            'cursor-not-allowed'
        );

        compileBtn.classList.add(
            'cursor-pointer'
        );

        logConsole("Connection linked.");

    } catch (err) {

        logConsole(`Connection failed: ${err.message}`);
    }
});

    document.getElementById('compileBtn').addEventListener('click', async () => {

    try {

        await window.api.flashProfile(activeProfile);

        document.getElementById('compileBtn').innerText =
            "Flash Complete!";

        setTimeout(() => {

            document.getElementById('compileBtn').innerText =
                "Compile & Flash";

        }, 2000);

    } catch (err) {

        logConsole(`Flash failed: ${err.message}`);
    }
});


async function initializeStudio() {
        window.api.onLayerChanged((layer) => {

            //console.log("ESP32 changed layer:", layer);

            switchLayer(layer);
        });

    const saved = await window.api.loadProfiles();

    if (
        saved &&
        Array.isArray(saved.profiles) &&
        saved.profiles.length > 0
    ) {

        profiles = saved.profiles;

        activeProfile =
            profiles.find(
                p => p.id === saved.activeProfileId
            ) || profiles[0];

    } else {

        profiles = [defaultProfile];

        activeProfile = defaultProfile;

        await persistProfiles();
    }

    updateProfileDropdown();

    switchLayer(0);

    logConsole("Studio Initialized.");
    document.getElementById('toggleHudBtn').addEventListener('click', async () => {

    await window.api.toggleHud();

    setTimeout(() => {

        window.api.updateHud({
            layer: activeLayer,
            profile: activeProfile
        });

    }, 300);
});

document.getElementById('hudOpacity').addEventListener('input', async (e) => {
    await window.api.setHudOpacity(
        Number(e.target.value) / 100

    );

});

}



initializeStudio();

document.getElementById("newProfileBtn")
    .addEventListener("click", createNewProfile);
