(function() {
    const { ref } = Vue;
    const { userApi } = window.AppApi;
    const { validatePhone, validateEmail } = window.AppUtils;

    const createUserStore = (toast) => {
        const user = ref(null);
        const showLogin = ref(false);
        const showRegister = ref(false);
        const loginForm = ref({ username: '', password: '' });
        const registerForm = ref({ username: '', password: '', confirmPassword: '', phone: '' });
        const profileForm = ref({ receiver: '', phone: '', email: '', address: '' });
        const passwordForm = ref({ oldPassword: '', newPassword: '', confirmPassword: '' });
        const profileTab = ref('info');
        const orderForm = ref({ receiver: '', phone: '', address: '', remark: '' });

        const loadUserInfo = async () => {
            const res = await userApi.info();
            if (res.code === 200 && res.data) {
                user.value = res.data;
                profileForm.value = {
                    receiver: res.data.username || '',
                    phone: res.data.phone || '',
                    email: res.data.email || '',
                    address: res.data.address || ''
                };
                orderForm.value.phone = res.data.phone || '';
                orderForm.value.address = res.data.address || '';
                orderForm.value.receiver = res.data.username || '';
            }
        };

        const login = async () => {
            if (!loginForm.value.username || !loginForm.value.password) {
                toast('请输入用户名和密码', 'error');
                return;
            }
            const res = await userApi.login(loginForm.value);
            if (res.code === 200) {
                user.value = res.data;
                showLogin.value = false;
                loginForm.value = { username: '', password: '' };
                toast('登录成功，欢迎回来！');
                await loadUserInfo();
            } else {
                toast(res.message || '登录失败', 'error');
            }
        };

        const register = async () => {
            if (!registerForm.value.username || !registerForm.value.password) {
                toast('请填写完整信息', 'error');
                return;
            }
            if (registerForm.value.password !== registerForm.value.confirmPassword) {
                toast('两次密码输入不一致', 'error');
                return;
            }
            if (!registerForm.value.phone) {
                toast('请输入手机号', 'error');
                return;
            }
            if (!validatePhone(registerForm.value.phone)) {
                toast('请输入正确的手机号', 'error');
                return;
            }
            const res = await userApi.register(registerForm.value);
            if (res.code === 200) {
                showRegister.value = false;
                showLogin.value = true;
                registerForm.value = { username: '', password: '', confirmPassword: '', phone: '' };
                toast('注册成功，请登录');
            } else {
                toast(res.message || '注册失败', 'error');
            }
        };

        const logout = async () => {
            await userApi.logout();
            user.value = null;
            showLogin.value = false;
            showRegister.value = false;
            toast('已安全退出');
        };

        const updateProfile = async () => {
            if (profileForm.value.email && !validateEmail(profileForm.value.email)) {
                toast('请输入正确的邮箱格式', 'error');
                return;
            }
            const res = await userApi.update({ email: profileForm.value.email });
            if (res.code === 200) {
                toast('信息保存成功');
                await loadUserInfo();
            } else {
                toast(res.message || '保存失败', 'error');
            }
        };

        const saveAddress = async () => {
            if (!profileForm.value.receiver || !profileForm.value.phone || !profileForm.value.address) {
                toast('请填写完整的收货信息', 'error');
                return;
            }
            if (profileForm.value.receiver.length < 2 || profileForm.value.receiver.length > 20) {
                toast('收货人姓名长度应为2-20个字符', 'error');
                return;
            }
            if (!validatePhone(profileForm.value.phone)) {
                toast('请输入正确的手机号', 'error');
                return;
            }
            if (profileForm.value.address.length < 5 || profileForm.value.address.length > 200) {
                toast('详细地址长度应为5-200个字符', 'error');
                return;
            }
            const res = await userApi.update({ 
                phone: profileForm.value.phone, 
                address: profileForm.value.address 
            });
            if (res.code === 200) {
                orderForm.value.receiver = profileForm.value.receiver;
                orderForm.value.phone = profileForm.value.phone;
                orderForm.value.address = profileForm.value.address;
                toast('地址保存成功');
                await loadUserInfo();
            } else {
                toast(res.message || '保存失败', 'error');
            }
        };

        const updatePassword = async () => {
            if (!passwordForm.value.oldPassword || !passwordForm.value.newPassword) {
                toast('请填写完整密码信息', 'error');
                return;
            }
            if (passwordForm.value.oldPassword.length < 6) {
                toast('原密码长度不能少于6位', 'error');
                return;
            }
            if (passwordForm.value.newPassword !== passwordForm.value.confirmPassword) {
                toast('两次密码输入不一致', 'error');
                return;
            }
            if (passwordForm.value.newPassword.length < 6) {
                toast('新密码长度不能少于6位', 'error');
                return;
            }
            if (passwordForm.value.newPassword.length > 20) {
                toast('新密码长度不能超过20位', 'error');
                return;
            }
            const res = await userApi.password(passwordForm.value);
            if (res.code === 200) {
                toast('密码修改成功');
                passwordForm.value = { oldPassword: '', newPassword: '', confirmPassword: '' };
            } else {
                toast(res.message || '修改失败', 'error');
            }
        };

        return {
            user,
            showLogin,
            showRegister,
            loginForm,
            registerForm,
            profileForm,
            passwordForm,
            profileTab,
            orderForm,
            loadUserInfo,
            login,
            register,
            logout,
            updateProfile,
            saveAddress,
            updatePassword
        };
    };

    window.UserStore = createUserStore;
})();
