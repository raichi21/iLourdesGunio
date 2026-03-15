// iLourSari - Login Page Script

document.addEventListener('DOMContentLoaded', function() {
  const loginForm = document.getElementById('loginForm');
  const emailInput = document.getElementById('email');
  const passwordInput = document.getElementById('password');
  const togglePasswordBtn = document.getElementById('togglePassword');
  const rememberMeCheckbox = document.getElementById('rememberMe');
  const errorMessage = document.getElementById('errorMessage');
  const successMessage = document.getElementById('successMessage');

  // Toggle password visibility
  togglePasswordBtn.addEventListener('click', function(e) {
    e.preventDefault();
    const type = passwordInput.type === 'password' ? 'text' : 'password';
    passwordInput.type = type;
    
    const icon = this.querySelector('i');
    icon.classList.toggle('fa-eye');
    icon.classList.toggle('fa-eye-slash');
  });

  // Handle form submission
  loginForm.addEventListener('submit', function(e) {
    e.preventDefault();
    
    clearMessages();
    
    const email = emailInput.value.trim();
    const password = passwordInput.value;

    if (!email || !password) {
      showError('Please fill in all fields');
      return;
    }

    // Attempt login
    const result = login(email, password);

    if (result.success) {
      showSuccess('Login successful! Redirecting...');
      
      // Remember me functionality
      if (rememberMeCheckbox.checked) {
        localStorage.setItem('ilousari-remember-email', email);
      } else {
        localStorage.removeItem('ilousari-remember-email');
      }

      // Redirect after a short delay
      setTimeout(() => {
        redirectByRole();
      }, 1000);
    } else {
      showError(result.error || 'Login failed. Please try again.');
    }
  });

  // Load remembered email if exists
  function loadRememberedEmail() {
    const rememberedEmail = localStorage.getItem('ilousari-remember-email');
    if (rememberedEmail) {
      emailInput.value = rememberedEmail;
      rememberMeCheckbox.checked = true;
    }
  }

  function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.remove('hidden');
    errorMessage.innerHTML = `<i class="fas fa-exclamation-circle"></i><span>${message}</span>`;
  }

  function showSuccess(message) {
    successMessage.textContent = message;
    successMessage.classList.remove('hidden');
    successMessage.innerHTML = `<i class="fas fa-check-circle"></i><span>${message}</span>`;
  }

  function clearMessages() {
    errorMessage.classList.add('hidden');
    successMessage.classList.add('hidden');
  }

  // Initialize
  loadRememberedEmail();

  // If already logged in, redirect to dashboard
  if (isAuthenticated()) {
    redirectByRole();
  }
});
