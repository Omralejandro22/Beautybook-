// App script: login with email validation, user registration, admin account, appointment storage
(function(){
  'use strict';

  const LS_APPTS = 'bb_appointments_v1';
  const LS_USER = 'bb_user_v1';
  const LS_USERS = 'bb_users_v1';

  // Admin credentials (exclusivas para administrador)
  const ADMIN_EMAIL = 'admin@beautybook.com';
  const ADMIN_PASSWORD = 'Admin123456!';

  // Funciones auxiliares
  function qs(sel, ctx=document){ return ctx.querySelector(sel); }
  function qsa(sel, ctx=document){ return Array.from((ctx||document).querySelectorAll(sel)); }

  // Validación de correo electrónico
  function isValidEmail(email){
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  // Validación de contraseña (mínimo 8 caracteres, debe tener mayúscula, número y carácter especial)
  function isValidPassword(password){
    if(password.length < 8) return false;
    if(!/[A-Z]/.test(password)) return false;
    if(!/[0-9]/.test(password)) return false;
    if(!/[!@#$%^&*]/.test(password)) return false;
    return true;
  }

  // Gestión de usuarios
  function loadUsers(){
    try{
      const users = JSON.parse(localStorage.getItem(LS_USERS) || '[]');
      return users;
    }catch(e){ return []; }
  }

  function saveUsers(users){
    localStorage.setItem(LS_USERS, JSON.stringify(users));
  }

  function userExists(email){
    const users = loadUsers();
    return users.some(u => u.email === email);
  }

  function registerUser(email, password, name){
    if(userExists(email)) return false;
    const users = loadUsers();
    users.push({ name, email, password });
    saveUsers(users);
    return true;
  }

  function authenticateUser(email, password){
    // Validar admin
    if(email === ADMIN_EMAIL && password === ADMIN_PASSWORD){
      return { email, role: 'admin' };
    }
    
    // Validar usuarios registrados
    const users = loadUsers();
    const user = users.find(u => u.email === email && u.password === password);
    if(user){
      return { email, role: 'cliente' };
    }
    
    return null;
  }

  function qs(sel, ctx=document){ return ctx.querySelector(sel); }
  function qsa(sel, ctx=document){ return Array.from((ctx||document).querySelectorAll(sel)); }

  function loadAppointments(){
    try{ return JSON.parse(localStorage.getItem(LS_APPTS) || '[]'); }
    catch(e){ return []; }
  }
  function saveAppointments(arr){ localStorage.setItem(LS_APPTS, JSON.stringify(arr)); }

  function formatDate(d){
    const dt = new Date(d);
    return dt.toLocaleDateString();
  }

  // Calendar grid helpers
  const DAYS = ['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'];

  function startOfWeek(date){ // return Monday
    const d = new Date(date);
    const day = d.getDay(); // 0 Sun ..6 Sat
    const diff = (day === 0 ? -6 : 1) - day; // shift to Monday
    d.setDate(d.getDate() + diff);
    d.setHours(0,0,0,0);
    return d;
  }

  function ymd(dt){ // yyyy-mm-dd
    const d = new Date(dt);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth()+1).padStart(2,'0');
    const dd = String(d.getDate()).padStart(2,'0');
    return `${yyyy}-${mm}-${dd}`;
  }

  function buildCalendarGrid(dateToShow = null, containerSelector = '.calendar-grid'){
    const container = qs(containerSelector);
    if(!container) return;
    
    // Si se proporciona una fecha, mostrar esa semana; si no, mostrar la actual
    const targetDate = dateToShow ? new Date(dateToShow) : new Date();
    const mon = startOfWeek(targetDate);
    const week = Array.from({length:7}).map((_,i)=>{ const d = new Date(mon); d.setDate(mon.getDate()+i); return d; });

    // build header
    const headerCols = ['<div class="time-col">Hora</div>'];
    headerCols.push(...week.map(d=>`<div class="day-col">${DAYS[d.getDay()===0?6:d.getDay()-1]}<br><small>${d.toLocaleDateString()}</small></div>`));
    const headerHTML = `<div class="grid-header">${headerCols.join('')}</div>`;

    // times: from 08:00 to 18:00 every hour
    const times = [];
    for(let h=8; h<=18; h++){ times.push(String(h).padStart(2,'0')+':00'); }

    // build body: for each time, add time-col + 7 slots
    const rows = [];
    rows.push('<div class="grid-body">');
    times.forEach(t=>{
      rows.push(`<div class="time-col">${t}</div>`);
      week.forEach(d=>{
        const dateStr = ymd(d);
        rows.push(`<div class="slot" data-date="${dateStr}" data-time="${t}"></div>`);
      });
    });
    rows.push('</div>');

    container.innerHTML = headerHTML + rows.join('');
  }

  function placeAppointmentsOnGrid(){
    try {
      const appts = loadAppointments();
      console.log('📋 Citas en localStorage:', appts.length);
      
      if(appts.length === 0) {
        console.log('ℹ️ No hay citas para mostrar');
        return;
      }
      
      // Limpiar todas las casillas
      const slots = qsa('.calendar-grid .slot');
      console.log('📊 Casillas disponibles en grid:', slots.length);
      
      slots.forEach(s => {
        s.innerHTML = '';
      });
      
      // Renderizar cada cita
      appts.forEach(a => {
        const selector = `.calendar-grid .slot[data-date="${a.date}"][data-time="${a.time}"]`;
        const cell = qs(selector);
        
        if(cell) {
          console.log(`✅ Renderizando: ${a.service} (${a.date} ${a.time})`);
          
          const appointmentDiv = document.createElement('div');
          appointmentDiv.className = 'appointment fade-in';
          appointmentDiv.style.cssText = `
            background: linear-gradient(90deg, #fff0f0, #fff6f6);
            border-left: 4px solid #b18597;
            padding: 8px;
            border-radius: 4px;
            font-size: 0.85em;
            word-wrap: break-word;
            overflow-wrap: break-word;
            margin-bottom: 4px;
          `;
          
          // Info de la cita
          const infoDiv = document.createElement('div');
          infoDiv.style.cssText = `margin-bottom: 6px;`;
          infoDiv.innerHTML = `
            <strong style="color: #382b22; display: block; font-size: 0.9em;">${a.service}</strong>
            <span style="color: #666; font-size: 0.75em; display: block;">${a.client}</span>
          `;
          appointmentDiv.appendChild(infoDiv);
          
          // Botón eliminar
          const delBtn = document.createElement('button');
          delBtn.className = 'btn btn-delete';
          delBtn.textContent = '🗑 Eliminar';
          delBtn.dataset.id = a.id;
          delBtn.style.cssText = `
            width: 100%;
            padding: 3px 6px;
            font-size: 0.7em;
            background: #ffcccc;
            border: 1px solid #b18597;
            cursor: pointer;
            border-radius: 3px;
            color: #382b22;
          `;
          delBtn.addEventListener('click', onDelete);
          appointmentDiv.appendChild(delBtn);
          
          cell.appendChild(appointmentDiv);
        } else {
          console.warn(`⚠️ No encontrada casilla para: ${a.date} ${a.time}`);
        }
      });
      
    } catch(e) {
      console.error('❌ Error en placeAppointmentsOnGrid:', e);
    }
  }

  function renderAppointments(){
    const list = qs('#appointments-list');
    if(!list) return;
    const appts = loadAppointments();
    // Obtener usuario actual
    let user = null;
    try {
      user = JSON.parse(localStorage.getItem(LS_USER) || 'null');
    } catch (e) { user = null; }
    let filtered = appts;
    // Si no es admin, solo mostrar citas del usuario actual
    if (user && user.role !== 'admin') {
      filtered = filtered.filter(a => a.client === user.email);
    }
    if(filtered.length === 0){
      list.innerHTML = '<div class="card">No hay citas programadas.</div>';
      return;
    }
    const html = filtered.slice().reverse().map(a=>{
      let adminBtns = '';
      if (user && user.role === 'admin') {
        adminBtns = `<button class="btn btn-edit" data-id="${a.id}" style="margin-right:6px;">Reagendar</button>`;
      }
      return `
        <div class="card flex slide-up" data-id="${a.id}">
          <div style="flex:1">
            <strong>${a.client}</strong> — ${a.service}<br>
            <span class="muted">${a.date} ${a.time}</span>
          </div>
          <div style="display:flex;gap:8px;align-items:center">
            ${adminBtns}<button class="btn btn-delete" data-id="${a.id}">Cancelar cita</button>
          </div>
        </div>
      `;
    }).join('\n');
    list.innerHTML = html;
    qsa('.btn-delete').forEach(b=> b.addEventListener('click', onDelete));
    // Botón reagendar solo para admin
    if (user && user.role === 'admin') {
      qsa('.btn-edit').forEach(btn => {
        btn.addEventListener('click', function() {
          const card = this.closest('.card.flex');
          if (!card) return;
          const id = card.getAttribute('data-id');
          const nuevaFecha = prompt('Nueva fecha (YYYY-MM-DD):');
          const nuevaHora = prompt('Nueva hora (HH:MM):');
          if (nuevaFecha && nuevaHora) {
            let appts = JSON.parse(localStorage.getItem('bb_appointments_v1') || '[]');
            appts = appts.map(a => a.id == id ? { ...a, date: nuevaFecha, time: nuevaHora } : a);
            localStorage.setItem('bb_appointments_v1', JSON.stringify(appts));
            location.reload();
          }
        });
      });
    }
  }

  // Validar si existe traslape de citas en la misma hora y fecha
  function hasTimeConflict(date, time){
    const appts = loadAppointments();
    return appts.some(a => a.date === date && a.time === time);
  }

  // Obtener citas del día actual ordenadas por hora
  function getAppointmentsForToday(){
    const today = ymd(new Date());
    const appts = loadAppointments();
    // Obtener usuario actual
    let user = null;
    try {
      user = JSON.parse(localStorage.getItem(LS_USER) || 'null');
    } catch (e) { user = null; }
    let filtered = appts.filter(a => a.date === today);
    // Si no es admin, solo mostrar citas del usuario actual
    if (user && user.role !== 'admin') {
      filtered = filtered.filter(a => a.client === user.email);
    }
    return filtered.sort((a, b) => a.time.localeCompare(b.time));
  }

  // Renderizar agenda diaria
  function renderDailyAgenda(){
    const agendaContainer = qs('#daily-agenda');
    if(!agendaContainer) return;
    
    const today = ymd(new Date());
    const appts = getAppointmentsForToday();
    
    if(appts.length === 0){
      agendaContainer.innerHTML = '<div class="card"><p style="margin:0; color:#999;">No hay citas para hoy</p></div>';
      return;
    }
    
    const todayDisplay = new Date(today).toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    const html = `
      <div class="card" style="margin-bottom:16px;">
        <h4 style="margin:0 0 12px 0; color:#382b22;">Agenda de hoy - ${todayDisplay}</h4>
        <div style="display: flex; flex-direction: column; gap: 8px;">
          ${appts.map(a => `
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 10px; background: rgba(255,240,240,0.6); border-radius: 6px; border-left: 3px solid #b18597;">
              <div>
                <strong style="color:#382b22;">${a.time}</strong>
                <br>
                <span style="color:#666; font-size:0.9em;">${a.service}</span>
                <br>
                <span style="color:#999; font-size:0.85em;">Cliente: ${a.client}</span>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
    agendaContainer.innerHTML = html;
  }

  function onDelete(e){
    const id = this.dataset.id;
    if(!id) return;
    if(!confirm('Eliminar esta cita?')) return;
    const el = this.closest('.card');
    if(el){
      el.classList.add('fade-out');
      el.addEventListener('animationend', function(){
        const appts = loadAppointments().filter(a=> String(a.id)!==String(id));
        saveAppointments(appts);
        renderAppointments();
        renderDailyAgenda();
      }, { once: true });
    } else {
      const appts = loadAppointments().filter(a=> String(a.id)!==String(id));
      saveAppointments(appts);
      renderAppointments();
      renderDailyAgenda();
    }
  }

  function handleLoginForm(){
    const loginSection = qs('#login-section');
    const registerSection = qs('#register-section');
    const loginForm = qs('#login-form');
    const registerForm = qs('#register-form');
    const toggleRegister = qs('#toggle-register');
    const toggleLogin = qs('#toggle-login');

    if(!loginForm) return;

    // Toggle entre login y registro
    toggleRegister?.addEventListener('click', (e) => {
      e.preventDefault();
      loginSection.style.display = 'none';
      registerSection.style.display = 'block';
      // Limpiar errores
      qsa('.error-msg').forEach(el => el.style.display = 'none');
    });

    toggleLogin?.addEventListener('click', (e) => {
      e.preventDefault();
      registerSection.style.display = 'none';
      loginSection.style.display = 'block';
      // Limpiar errores
      qsa('.error-msg').forEach(el => el.style.display = 'none');
    });

    // Formulario de login
    loginForm.addEventListener('submit', function(ev){
      ev.preventDefault();
      
      const email = qs('#email', loginForm)?.value?.trim();
      const password = qs('#password', loginForm)?.value?.trim();
      const emailError = qs('#email-error');
      const passwordError = qs('#password-error');

      // Limpiar errores
      emailError.style.display = 'none';
      passwordError.style.display = 'none';

      // Validación
      if(!email){
        emailError.textContent = 'Ingresa tu correo electrónico';
        emailError.style.display = 'block';
        return;
      }

      if(!isValidEmail(email)){
        emailError.textContent = 'Correo electrónico inválido';
        emailError.style.display = 'block';
        return;
      }

      if(!password){
        passwordError.textContent = 'Ingresa tu contraseña';
        passwordError.style.display = 'block';
        return;
      }

      // Autenticar usuario
      const user = authenticateUser(email, password);
      if(!user){
        passwordError.textContent = 'Correo o contraseña incorrectos';
        passwordError.style.display = 'block';
        return;
      }

      // Guardar sesión
      localStorage.setItem(LS_USER, JSON.stringify(user));
      // Redirigir según el rol
      if (user.role === 'admin') {
        window.location.href = 'calendar.html';
      } else {
        window.location.href = 'services.html';
      }
    });

    // Formulario de registro
    registerForm?.addEventListener('submit', function(ev){
      ev.preventDefault();
      
      const name = qs('#reg-name', registerForm)?.value?.trim();
      const email = qs('#reg-email', registerForm)?.value?.trim();
      const password = qs('#reg-password', registerForm)?.value?.trim();
      const passwordConfirm = qs('#reg-password-confirm', registerForm)?.value?.trim();
      
      const nameError = qs('#reg-name-error');
      const emailError = qs('#reg-email-error');
      const passwordError = qs('#reg-password-error');
      const passwordConfirmError = qs('#reg-password-confirm-error');

      // Limpiar errores
      nameError.style.display = 'none';
      emailError.style.display = 'none';
      passwordError.style.display = 'none';
      passwordConfirmError.style.display = 'none';

      // Validación de nombre
      if(!name){
        nameError.textContent = 'Ingresa tu nombre completo';
        nameError.style.display = 'block';
        return;
      }

      if(name.length < 3){
        nameError.textContent = 'El nombre debe tener al menos 3 caracteres';
        nameError.style.display = 'block';
        return;
      }

      // Validación de correo
      if(!email){
        emailError.textContent = 'Ingresa tu correo electrónico';
        emailError.style.display = 'block';
        return;
      }

      if(!isValidEmail(email)){
        emailError.textContent = 'Correo electrónico inválido';
        emailError.style.display = 'block';
        return;
      }

      if(email === ADMIN_EMAIL){
        emailError.textContent = 'Este correo está reservado';
        emailError.style.display = 'block';
        return;
      }

      if(userExists(email)){
        emailError.textContent = 'Este correo ya está registrado';
        emailError.style.display = 'block';
        return;
      }

      // Validación de contraseña
      if(!password){
        passwordError.textContent = 'Ingresa una contraseña';
        passwordError.style.display = 'block';
        return;
      }

      if(!isValidPassword(password)){
        passwordError.textContent = 'Mín. 8 caracteres, 1 mayúscula, 1 número y 1 carácter especial (!@#$%^&*)';
        passwordError.style.display = 'block';
        return;
      }

      if(password !== passwordConfirm){
        passwordConfirmError.textContent = 'Las contraseñas no coinciden';
        passwordConfirmError.style.display = 'block';
        return;
      }

      // Registrar usuario
      if(registerUser(email, password, name)){
        alert('¡Registro exitoso! Ahora puedes iniciar sesión.');
        registerSection.style.display = 'none';
        loginSection.style.display = 'block';
        registerForm.reset();
      } else {
        emailError.textContent = 'Error al registrar. Intenta de nuevo.';
        emailError.style.display = 'block';
      }
    });
  }

  function handleAppointmentForm(){
    const form = qs('.form-inline');
    if(!form) return;
    form.addEventListener('submit', function(ev){
      ev.preventDefault();
      const client = form.querySelector('input[name="client"]')?.value?.trim() || '';
      const serviceCheckboxes = qsa('input[name="services"]:checked');
      const services = Array.from(serviceCheckboxes).map(cb => cb.value).join(', ');
      const date = form.querySelector('input[name="date"]')?.value || '';
      const time = form.querySelector('input[name="time"]')?.value || '';
      if(!client || !services || !date || !time){
        alert('Completa todos los campos de la cita');
        return;
      }
      // VALIDAR TRASLAPES
      if(hasTimeConflict(date, time)){
        alert('⚠️ Ya existe una cita en este horario. Por favor, elige otra hora.');
        return;
      }
      const appts = loadAppointments();
      const item = { id: Date.now(), client, service: services, date, time };
      appts.push(item);
      saveAppointments(appts);
      
      console.log('💾 Cita guardada:', item);
      console.log('📋 Total citas ahora:', appts.length);
      
      form.reset();
      renderAppointments();
      renderDailyAgenda();
      
      // highlight newly added in the list
      setTimeout(()=>{
        const added = document.querySelector(`.card[data-id="${item.id}"]`);
        if(added){
          added.classList.add('just-added');
          added.scrollIntoView({behavior:'smooth', block:'center'});
          setTimeout(()=> added.classList.remove('just-added'), 1200);
        }
      }, 80);
      
      // button feedback
      const btn = form.querySelector('button[type="submit"]');
      if(btn){
        const original = btn.textContent;
        btn.textContent = '✅ Cita agregada';
        setTimeout(()=> btn.textContent = original, 1500);
      }
      
      // Mostrar confirmación visual
      alert(`✅ Cita agregada:\n${service} - ${client}\nFecha: ${date}\nHora: ${time}`);
    });
  }

  function setFooterYear(){
    const el = qs('#year');
    if(el) el.textContent = new Date().getFullYear();
  }

  function prefillClient(){
    const userRaw = localStorage.getItem(LS_USER);
    if(!userRaw) return;
    try{
      const user = JSON.parse(userRaw);
      const clientInput = qs('input[name="client"]');
      if(clientInput && user.email) clientInput.value = user.email;
    }catch(e){}
  }

    function prefillService(){
      const selectedService = localStorage.getItem('selectedService');
      if(selectedService) {
        const serviceCheckbox = qs('input[name="services"][value="' + selectedService + '"]');
        if(serviceCheckbox) {
          serviceCheckbox.checked = true;
          localStorage.removeItem('selectedService');
          console.log(`✨ Servicio pre-rellenado: ${selectedService}`);
        }
      }
    }

  // Configurar toggle del dropdown de servicios
  function setupServiceToggle() {
    const toggleBtn = qs('#serviceToggle');
    const dropdown = qs('#serviceDropdown');
    
    if(toggleBtn && dropdown) {
      toggleBtn.addEventListener('click', function(e) {
        e.preventDefault();
        const isHidden = dropdown.style.display === 'none';
        dropdown.style.display = isHidden ? 'block' : 'none';
        toggleBtn.classList.toggle('active', isHidden);
      });
      
      // No es necesario cerrar con checkboxes, pero se puede dar feedback
      qsa('input[name="services"]').forEach(checkbox => {
        checkbox.addEventListener('change', function() {
          // Servicios de uñas
          const nailServices = [
            'Uñas Acrílicas',
            'Uñas Polygel',
            'Uñas Soft Gel',
            'Gel Semipermanente'
          ];
          const pedicureService = 'Pedicura';
          const checked = qsa('input[name="services"]:checked');
          const checkedValues = checked.map(cb => cb.value);
          // Si se selecciona un servicio de uñas, deshabilitar los otros de uñas (excepto Pedicura)
          if (nailServices.some(s => checkedValues.includes(s))) {
            qsa('input[name="services"]').forEach(cb => {
              if (nailServices.includes(cb.value) && !checkedValues.includes(cb.value)) {
                cb.disabled = true;
              }
              // Pedicura siempre habilitado
              if (cb.value === pedicureService) {
                cb.disabled = false;
              }
            });
          } else {
            // Si no hay uñas seleccionadas, habilitar todos
            qsa('input[name="services"]').forEach(cb => {
              cb.disabled = false;
            });
          }
          // Texto del botón
          const checkedCount = checked.length;
          if(checkedCount > 0) {
            toggleBtn.textContent = `✓ ${checkedCount} Servicio${checkedCount > 1 ? 's' : ''} seleccionado${checkedCount > 1 ? 's' : ''}`;
          } else {
            toggleBtn.textContent = '📋 Servicios';
          }
        });
      });
    }
  }

  // Configurar transiciones entre páginas
  function setupPageTransitions() {
    document.querySelectorAll('a[href*=".html"]').forEach(link => {
      link.addEventListener('click', function(e) {
        // No interceptar si es un link de logout o actual
        const href = this.getAttribute('href');
        const currentPage = window.location.pathname.split('/').pop();
        
        if(href && href !== currentPage && !href.includes('javascript:')) {
          e.preventDefault();
          document.body.classList.add('page-exit');
          
          setTimeout(() => {
            window.location.href = href;
          }, 400);
        }
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function(){
    console.log('🚀 Inicializando BeautyBook...');
    setFooterYear();
    handleLoginForm();
    handleAppointmentForm();
    renderAppointments();
    renderDailyAgenda();
    
    // Grid de calendario eliminado - solo mostramos agenda diaria
    console.log('✅ BeautyBook listo!');
    
    prefillClient();
    
    prefillService();

    // Toggle de servicios dropdown
    setupServiceToggle();

    // Agregar transiciones entre páginas
    setupPageTransitions();

    // Función de testing para usuario
    window.debugBeautyBook = function() {
      console.log('=== 🔍 DEBUG BEAUTYBOOK ===');
      const appts = loadAppointments();
      console.log(`Total citas: ${appts.length}`);
      appts.forEach(a => console.log(`  • ${a.date} ${a.time} - ${a.service} (${a.client})`));
    };

      // Función para pre-rellenar el servicio desde el catálogo
      window.bookService = function(serviceName) {
        localStorage.setItem('selectedService', serviceName);
        window.location.href = 'calendar.html';
      };
  });

})();
