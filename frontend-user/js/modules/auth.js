

(function() {
    const createAuthModule = (api, showToast) => {
        const user = Vue.ref(null);
        const showLogin = Vue.ref(false);
        const showRegister = Vue.ref(false);
        const profileTab = Vue.ref('info');
        
        const loginForm = Vue.ref({ username: '', password: '' });
        const registerForm = Vue.ref({ username: '', password: '', confirmPassword: '', phone: '' });
        const profileForm = Vue.ref({ receiver: '', phone: '', email: '', address: '' });
        const passwordForm = Vue.ref({ oldPassword: '', newPassword: '', confirmPassword: '' });

        const loadUserInfo = async () => {
            const res = await api.user.info();
            if (res.code === 200 && res.data) {
                user.value = res.data;
                profileForm.value = {
                    receiver: res.data.username || '',
                    phone: res.data.phone || '',
                    email: res.data.email || '',
                    address: res.data.address || ''
                };
            }
        };

        const login = async () => {
            if (!loginForm.value.username || !loginForm.value.password) {
                showToast('请输入用户名和密码', 'error');
                return;
            }
            const res = await api.user.login(loginForm.value);
            if (res.code === 200) {
                user.value = res.data;
                showLogin.value = false;
                loginForm.value = { username: '', password: '' };
                showToast('登录成功，欢迎回来！');
                loadUserInfo();
            } else {
                showToast(res.message || '登录失败', 'error');
            }
        };

        const register = async () => {
            if (!registerForm.value.username || !registerForm.value.password) {
                showToast('请填写完整信息', 'error');
                return;
            }
            if (registerForm.value.password !== registerForm.value.confirmPassword) {
                showToast('两次密码输入不一致', 'error');
                return;
            }
            if (!registerForm.value.phone) {
                showToast('请输入手机号', 'error');
                return;
            }
            if (!window.AppUtils.validatePhone(registerForm.value.phone)) {
                showToast('请输入正确的手机号', 'error');
                return;
            }
            const res = await api.user.register(registerForm.value);
            if (res.code === 200) {
                showRegister.value = false;
                showLogin.value = true;
                registerForm.value = { username: '', password: '', confirmPassword: '', phone: '' };
                showToast('注册成功，请登录');
            } else {
                showToast(res.message || '注册失败', 'error');
            }
        };

        const logout = async () => {
            await api.user.logout();
            user.value = null;
            showToast('已安全退出');
        };

        const updateProfile = async () => {
            if (profileForm.value.email && !window.AppUtils.validateEmail(profileForm.value.email)) {
                showToast('请输入正确的邮箱格式', 'error');
                return;
            }
            const res = await api.user.update({ email: profileForm.value.email });
            if (res.code === 200) {
                showToast('信息保存成功');
                loadUserInfo();
            } else {
                showToast(res.message || '保存失败', 'error');
            }
        };

        const saveAddress = async () => {
            if (!profileForm.value.receiver || !profileForm.value.phone || !profileForm.value.address) {
                showToast('请填写完整的收货信息', 'error');
                return;
            }
            if (profileForm.value.receiver.length < 2 || profileForm.value.receiver.length > 20) {
                showToast('收货人姓名长度应为2-20个字符', 'error');
                return;
            }
            if (!window.AppUtils.validatePhone(profileForm.value.phone)) {
                showToast('请输入正确的手机号', 'error');
                return;
            }
            if (profileForm.value.address.length < 5 || profileForm.value.address.length > 200) {
                showToast('详细地址长度应为5-200个字符', 'error');
                return;
            }
            const res = await api.user.update({ 
                phone: profileForm.value.phone, 
                address: profileForm.value.address 
            });
            if (res.code === 200) {
                showToast('地址保存成功');
                loadUserInfo();
            } else {
                showToast(res.message || '保存失败', 'error');
            }
        };

        const updatePassword = async () => {
            if (!passwordForm.value.oldPassword || !passwordForm.value.newPassword) {
                showToast('请填写完整密码信息', 'error');
                return;
            }
            if (passwordForm.value.oldPassword.length < 6) {
                showToast('原密码长度不能少于6位', 'error');
                return;
            }
            if (passwordForm.value.newPassword !== passwordForm.value.confirmPassword) {
                showToast('两次密码输入不一致', 'error');
                return;
            }
            if (passwordForm.value.newPassword.length < 6) {
                showToast('新密码长度不能少于6位', 'error');
                return;
            }
            if (passwordForm.value.newPassword.length > 20) {
                showToast('新密码长度不能超过20位', 'error');
                return;
            }
            const res = await api.user.updatePassword(passwordForm.value);
            if (res.code === 200) {
                showToast('密码修改成功');
                passwordForm.value = { oldPassword: '', newPassword: '', confirmPassword: '' };
            } else {
                showToast(res.message || '修改失败', 'error');
            }
        };

        return {
            user,
            showLogin,
            showRegister,
            profileTab,
            loginForm,
            registerForm,
            profileForm,
            passwordForm,
            loadUserInfo,
            login,
            register,
            logout,
            updateProfile,
            saveAddress,
            updatePassword
        };
    };

    window.AppAuthModule = createAuthModule;
})();
