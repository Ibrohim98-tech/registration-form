document.addEventListener('DOMContentLoaded', function() {
    // Elementlarni tanlab olish
    const form = document.getElementById('registrationForm');
    const usernameInput = document.getElementById('username');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const passwordConfirmInput = document.getElementById('passwordConfirm');
    const passwordToggle = document.getElementById('passwordToggle');
    const passwordConfirmToggle = document.getElementById('passwordConfirmToggle');
    const submitBtn = document.getElementById('submitBtn');
    const successMessage = document.getElementById('successMessage');
    
    // Parolni ko'rsatish/yashirish
    function setupPasswordToggle(toggleElement, inputElement) {
        toggleElement.addEventListener('click', function() {
            const type = inputElement.getAttribute('type') === 'password' ? 'text' : 'password';
            inputElement.setAttribute('type', type);
            
            // Ko'z iconini o'zgartirish
            const eyeIcon = this.querySelector('i');
            eyeIcon.classList.toggle('fa-eye');
            eyeIcon.classList.toggle('fa-eye-slash');
        });
    }
    
    setupPasswordToggle(passwordToggle, passwordInput);
    setupPasswordToggle(passwordConfirmToggle, passwordConfirmInput);
    
    // Formani yuborish
    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        // Validatsiya
        const isUsernameValid = validateUsername();
        const isEmailValid = validateEmail();
        const isPasswordValid = validatePassword();
        const isPasswordConfirmValid = validatePasswordConfirm();
        
        if (isUsernameValid && isEmailValid && isPasswordValid && isPasswordConfirmValid) {
            // Yuklanish animatsiyasini ko'rsatish
            submitBtn.classList.add('loading');
            
            try {
                // API ga so'rov yuborish
                const response = await fetch('http://localhost:3000/api/register', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        username: usernameInput.value.trim(),
                        email: emailInput.value.trim(),
                        password: passwordInput.value,
                        passwordConfirm: passwordConfirmInput.value
                    })
                });
                
                const data = await response.json();
                
                if (data.success) {
                    // Muvaffaqiyatli xabarini ko'rsatish
                    successMessage.style.display = 'block';
                    successMessage.innerHTML = `<i class="fas fa-check-circle"></i> ${data.message}`;
                    
                    // Formani tozalash
                    form.reset();
                    
                    // 3 soniyadan so'ng xabarni yashirish
                    setTimeout(() => {
                        successMessage.style.display = 'none';
                    }, 3000);
                } else {
                    alert(`Xatolik: ${data.message}`);
                }
            } catch (error) {
                console.error('Xatolik:', error);
                alert('Serverga ulanishda xatolik yuz berdi. Server ishlamayotgan bo\'lishi mumkin.');
            } finally {
                // Yuklanish animatsiyasini yashirish
                submitBtn.classList.remove('loading');
            }
        }
    });
    
    // Real-time validatsiya
    usernameInput.addEventListener('input', validateUsername);
    emailInput.addEventListener('input', validateEmail);
    passwordInput.addEventListener('input', function() {
        validatePassword();
        validatePasswordConfirm(); // Parol o'zgarganda tasdiqlashni ham tekshirish
    });
    passwordConfirmInput.addEventListener('input', validatePasswordConfirm);
    
    // Validatsiya funksiyalari
    function validateUsername() {
        const username = usernameInput.value.trim();
        const errorElement = document.getElementById('usernameError');
        const groupElement = document.getElementById('usernameGroup');
        
        if (username === '') {
            showError(usernameInput, errorElement, groupElement, 'Ism maydoni to\'ldirilishi shart');
            return false;
        } else if (username.length < 3) {
            showError(usernameInput, errorElement, groupElement, 'Ism kamida 3 ta belgidan iborat bo\'lishi kerak');
            return false;
        } else {
            showSuccess(usernameInput, errorElement, groupElement);
            return true;
        }
    }
    
    function validateEmail() {
        const email = emailInput.value.trim();
        const errorElement = document.getElementById('emailError');
        const groupElement = document.getElementById('emailGroup');
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        
        if (email === '') {
            showError(emailInput, errorElement, groupElement, 'Email maydoni to\'ldirilishi shart');
            return false;
        } else if (!emailRegex.test(email)) {
            showError(emailInput, errorElement, groupElement, 'Yaroqli email manzilini kiriting');
            return false;
        } else {
            showSuccess(emailInput, errorElement, groupElement);
            return true;
        }
    }
    
    function validatePassword() {
        const password = passwordInput.value;
        const errorElement = document.getElementById('passwordError');
        const groupElement = document.getElementById('passwordGroup');
        
        if (password === '') {
            showError(passwordInput, errorElement, groupElement, 'Parol maydoni to\'ldirilishi shart');
            return false;
        } else if (password.length < 6) {
            showError(passwordInput, errorElement, groupElement, 'Parol kamida 6 ta belgidan iborat bo\'lishi kerak');
            return false;
        } else {
            showSuccess(passwordInput, errorElement, groupElement);
            return true;
        }
    }
    
    function validatePasswordConfirm() {
        const password = passwordInput.value;
        const passwordConfirm = passwordConfirmInput.value;
        const errorElement = document.getElementById('passwordConfirmError');
        const groupElement = document.getElementById('passwordConfirmGroup');
        
        if (passwordConfirm === '') {
            showError(passwordConfirmInput, errorElement, groupElement, 'Parolni tasdiqlash maydoni to\'ldirilishi shart');
            return false;
        } else if (passwordConfirm !== password) {
            showError(passwordConfirmInput, errorElement, groupElement, 'Parollar mos kelmadi');
            return false;
        } else {
            showSuccess(passwordConfirmInput, errorElement, groupElement);
            return true;
        }
    }
    
    // Xatolikni ko'rsatish
    function showError(input, errorElement, groupElement, message) {
        errorElement.textContent = message;
        groupElement.classList.add('error');
        groupElement.classList.remove('success');
    }
    
    // Muvaffaqiyatni ko'rsatish
    function showSuccess(input, errorElement, groupElement) {
        errorElement.textContent = '';
        groupElement.classList.remove('error');
        groupElement.classList.add('success');
    }
});

// Admin Panel funksiyalari
function showAdminPanel() {
    document.getElementById('adminPanel').style.display = 'block';
    document.body.style.overflow = 'hidden';
    loadUsers();
}

function hideAdminPanel() {
    document.getElementById('adminPanel').style.display = 'none';
    document.body.style.overflow = 'auto';
}

async function loadUsers() {
    const usersList = document.getElementById('usersList');
    usersList.innerHTML = '<p>Ma\'lumotlar yuklanmoqda...</p>';
    
    try {
        const response = await fetch('http://localhost:3000/api/users');
        const data = await response.json();
        
        if (data.success && data.users.length > 0) {
            let usersHTML = '';
            data.users.forEach(user => {
                usersHTML += `
                    <div class="user-item">
                        <p><strong>Ism:</strong> ${user.username}</p>
                        <p><strong>Email:</strong> ${user.email}</p>
                        <p><strong>Ro'yxatdan o'tgan sana:</strong> ${new Date(user.createdAt).toLocaleString('uz-UZ')}</p>
                    </div>
                `;
            });
            usersList.innerHTML = usersHTML;
        } else {
            usersList.innerHTML = '<p>Hali hech qanday foydalanuvchi ro\'yxatdan o\'tmagan</p>';
        }
    } catch (error) {
        console.error('Xatolik:', error);
        usersList.innerHTML = '<p>Ma\'lumotlarni yuklashda xatolik yuz berdi</p>';
    }
}

async function clearAllData() {
    if (confirm('Haqiqatan ham barcha ma\'lumotlarni o\'chirmoqchimisiz? Bu amalni ortga qaytarib bo\'lmaydi.')) {
        try {
            const response = await fetch('http://localhost:3000/api/clear', {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json'
                }
            });
            
            const data = await response.json();
            
            if (data.success) {
                alert('Barcha ma\'lumotlar muvaffaqiyatli o\'chirildi');
                loadUsers();
            } else {
                alert('Ma\'lumotlarni o\'chirishda xatolik: ' + data.message);
            }
        } catch (error) {
            console.error('Xatolik:', error);
            alert('Serverga ulanishda xatolik yuz berdi. Server ishlamayotgan bo\'lishi mumkin.');
        }
    }
}