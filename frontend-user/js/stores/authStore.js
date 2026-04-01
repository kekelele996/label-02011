const AuthStore = {
    user: Vue.ref(null),
    showLogin: Vue.ref(false),
    showRegister: Vue.ref(false),
    profileTab: Vue.ref('info'),

    loginForm: Vue.ref({ username: '', password: '' }),
    registerForm: Vue.ref({ username: '', password: '', confirmPassword: '', phone: '' }),
    orderForm: Vue.ref({ receiver: '', phone: '', address: '', remark: '' }),
    profileForm: Vue.ref({ receiver: '', phone: '', email: '', address: '' }),
    passwordForm: Vue.ref({ oldPassword: '', newPassword: '', confirmPassword: '' }),

    async login() {
        if (!AuthStore.loginForm.value.username || !AuthStore.loginForm.value.password) {
            AppUtils.showToast('请输入用户名和密码', 'error');
            return false;
        }
        const res = await ApiService.user.login(AuthStore.loginForm.value);
        if (res.code === 200) {
            AuthStore.user.value = res.data;
            AuthStore.showLogin.value = false;
            AuthStore.loginForm.value = { username: '', password: '' };
            AppUtils.showToast('登录成功，欢迎回来！');
            CartStore.loadCartCount();
            AuthStore.loadUserInfo();
            return true;
        }
        AppUtils.showToast(res.message || '登录失败', 'error');
        return false;
    },

    async register() {
        if (!AuthStore.registerForm.value.username || !AuthStore.registerForm.value.password) {
            AppUtils.showToast('请填写完整信息', 'error');
            return false;
        }
        if (AuthStore.registerForm.value.password !== AuthStore.registerForm.value.confirmPassword) {
            AppUtils.showToast('两次密码输入不一致', 'error');
            return false;
        }
        if (!AuthStore.registerForm.value.phone) {
            AppUtils.showToast('请输入手机号', 'error');
            return false;
        }
        if (!AppUtils.validatePhone(AuthStore.registerForm.value.phone)) {
            AppUtils.showToast('请输入正确的手机号', 'error');
            return false;
        }
        const res = await ApiService.user.register(AuthStore.registerForm.value);
        if (res.code === 200) {
            AuthStore.showRegister.value = false;
            AuthStore.showLogin.value = true;
            AuthStore.registerForm.value = { username: '', password: '', confirmPassword: '', phone: '' };
            AppUtils.showToast('注册成功，请登录');
            return true;
        }
        AppUtils.showToast(res.message || '注册失败', 'error');
        return false;
    },

    async logout() {
        await ApiService.user.logout();
        AuthStore.user.value = null;
        CartStore.cartCount.value = 0;
        AppUtils.showToast('已安全退出');
    },

    async loadUserInfo() {
        const res = await ApiService.user.info();
        if (res.code === 200 && res.data) {
            AuthStore.user.value = res.data;
            AuthStore.profileForm.value = {
                receiver: res.data.username || '',
                phone: res.data.phone || '',
                email: res.data.email || '',
                address: res.data.address || ''
            };
            AuthStore.orderForm.value.phone = res.data.phone || '';
            AuthStore.orderForm.value.address = res.data.address || '';
            AuthStore.orderForm.value.receiver = res.data.username || '';
        }
    },

    async updateProfile() {
        if (AuthStore.profileForm.value.email && !AppUtils.validateEmail(AuthStore.profileForm.value.email)) {
            AppUtils.showToast('请输入正确的邮箱格式', 'error');
            return false;
        }
        const res = await ApiService.user.update({ email: AuthStore.profileForm.value.email });
        if (res.code === 200) {
            AppUtils.showToast('信息保存成功');
            AuthStore.loadUserInfo();
            return true;
        }
        AppUtils.showToast(res.message || '保存失败', 'error');
        return false;
    },

    async saveAddress() {
        if (!AuthStore.profileForm.value.receiver || !AuthStore.profileForm.value.phone || !AuthStore.profileForm.value.address) {
            AppUtils.showToast('请填写完整的收货信息', 'error');
            return false;
        }
        if (AuthStore.profileForm.value.receiver.length < 2 || AuthStore.profileForm.value.receiver.length > 20) {
            AppUtils.showToast('收货人姓名长度应为2-20个字符', 'error');
            return false;
        }
        if (!AppUtils.validatePhone(AuthStore.profileForm.value.phone)) {
            AppUtils.showToast('请输入正确的手机号', 'error');
            return false;
        }
        if (AuthStore.profileForm.value.address.length < 5 || AuthStore.profileForm.value.address.length > 200) {
            AppUtils.showToast('详细地址长度应为5-200个字符', 'error');
            return false;
        }
        const res = await ApiService.user.update({
            phone: AuthStore.profileForm.value.phone,
            address: AuthStore.profileForm.value.address
        });
        if (res.code === 200) {
            AuthStore.orderForm.value.receiver = AuthStore.profileForm.value.receiver;
            AuthStore.orderForm.value.phone = AuthStore.profileForm.value.phone;
            AuthStore.orderForm.value.address = AuthStore.profileForm.value.address;
            AppUtils.showToast('地址保存成功');
            AuthStore.loadUserInfo();
            return true;
        }
        AppUtils.showToast(res.message || '保存失败', 'error');
        return false;
    },

    async updatePassword() {
        if (!AuthStore.passwordForm.value.oldPassword || !AuthStore.passwordForm.value.newPassword) {
            AppUtils.showToast('请填写完整密码信息', 'error');
            return false;
        }
        if (AuthStore.passwordForm.value.oldPassword.length < 6) {
            AppUtils.showToast('原密码长度不能少于6位', 'error');
            return false;
        }
        if (AuthStore.passwordForm.value.newPassword !== AuthStore.passwordForm.value.confirmPassword) {
            AppUtils.showToast('两次密码输入不一致', 'error');
            return false;
        }
        if (AuthStore.passwordForm.value.newPassword.length < 6) {
            AppUtils.showToast('新密码长度不能少于6位', 'error');
            return false;
        }
        if (AuthStore.passwordForm.value.newPassword.length > 20) {
            AppUtils.showToast('新密码长度不能超过20位', 'error');
            return false;
        }
        const res = await ApiService.user.password(AuthStore.passwordForm.value);
        if (res.code === 200) {
            AppUtils.showToast('密码修改成功');
            AuthStore.passwordForm.value = { oldPassword: '', newPassword: '', confirmPassword: '' };
            return true;
        }
        AppUtils.showToast(res.message || '修改失败', 'error');
        return false;
    }
};
