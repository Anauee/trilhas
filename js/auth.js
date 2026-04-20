// === AUTH LOGIC ===

document.addEventListener('DOMContentLoaded', () => {
  setupAuthModals();
  handleAuthStateChange();
  setupAuthForms();
});

function setupAuthModals() {
  const btnOpenLogin = document.getElementById('btnOpenLogin');
  const modalLoginOverlay = document.getElementById('modalLoginOverlay');
  const modalLoginClose = document.getElementById('modalLoginClose');
  
  const modalRegisterOverlay = document.getElementById('modalRegisterOverlay');
  const modalRegisterClose = document.getElementById('modalRegisterClose');
  
  const btnToRegister = document.getElementById('btnToRegister');
  const btnToLogin = document.getElementById('btnToLogin');

  // Open Login
  if (btnOpenLogin) {
    btnOpenLogin.addEventListener('click', () => {
      modalLoginOverlay.classList.add('active');
      document.body.style.overflow = 'hidden';
    });
  }

  // Close Login
  if (modalLoginClose) {
    modalLoginClose.addEventListener('click', () => {
      modalLoginOverlay.classList.remove('active');
      document.body.style.overflow = '';
    });
  }

  // Close Register
  if (modalRegisterClose) {
    modalRegisterClose.addEventListener('click', () => {
      modalRegisterOverlay.classList.remove('active');
      document.body.style.overflow = '';
    });
  }

  // Switch to Register
  if (btnToRegister) {
    btnToRegister.addEventListener('click', (e) => {
      e.preventDefault();
      modalLoginOverlay.classList.remove('active');
      modalRegisterOverlay.classList.add('active');
    });
  }

  // Switch to Login
  if (btnToLogin) {
    btnToLogin.addEventListener('click', (e) => {
      e.preventDefault();
      modalRegisterOverlay.classList.remove('active');
      modalLoginOverlay.classList.add('active');
    });
  }

  // Close on overlay click
  [modalLoginOverlay, modalRegisterOverlay].forEach(overlay => {
    if (overlay) {
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
          overlay.classList.remove('active');
          document.body.style.overflow = '';
        }
      });
    }
  });
}

function handleAuthStateChange() {
  const navAuth = document.getElementById('navAuth');
  const navUser = document.getElementById('navUser');

  if (!window.supabaseClient) {
    console.error('Supabase client não encontrado!');
    return;
  }

  window.supabaseClient.auth.onAuthStateChange((event, session) => {
    console.log('Auth Event:', event, session);
    if (session && session.user) {
      if (navAuth) navAuth.style.display = 'none';
      if (navUser) navUser.style.display = 'block';
    } else {
      if (navAuth) navAuth.style.display = 'block';
      if (navUser) navUser.style.display = 'none';
    }
  });
}

async function setupAuthForms() {
  const formLogin = document.getElementById('formLogin');
  const formRegister = document.getElementById('formRegister');

  if (formLogin) {
    formLogin.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('loginEmail').value;
      const password = document.getElementById('loginPassword').value;
      
      console.log('Tentando login para:', email);
      const { data, error } = await window.supabaseClient.auth.signInWithPassword({ email, password });
      
      if (error) {
        console.error('Erro no login:', error);
        alert('Erro ao entrar: ' + error.message);
      } else {
        console.log('Login realizado com sucesso!');
        document.getElementById('modalLoginOverlay').classList.remove('active');
        document.body.style.overflow = '';
      }
    });
  }

  if (formRegister) {
    formRegister.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('regEmail').value;
      const password = document.getElementById('regPassword').value;
      
      console.log('Tentando registro para:', email);
      const { data, error } = await window.supabaseClient.auth.signUp({ email, password });
      
      if (error) {
        console.error('Erro no registro:', error);
        alert('Erro ao cadastrar: ' + error.message);
      } else {
        console.log('Registro bem sucedido:', data);
        alert('Cadastro realizado! Verifique seu email para confirmar.');
        document.getElementById('modalRegisterOverlay').classList.remove('active');
        document.body.style.overflow = '';
      }
    });
  }
}

async function signOut() {
  if (window.supabaseClient) {
    const { error } = await window.supabaseClient.auth.signOut();
    if (error) console.error('Error signing out:', error);
    else location.reload();
  }
}
