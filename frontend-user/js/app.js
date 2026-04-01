/**
 * 鲜果优选 - 主应用
 * Vue 3 Composition API
 */
const { createApp, ref, computed, onMounted, onUnmounted, watch } = Vue;
const API_BASE = '/api';
const DESKTOP_BREAKPOINT = 992;

// 网络请求错误类型
const ErrorTypes = {
    NETWORK: 'NETWORK',
    TIMEOUT: 'TIMEOUT',
    SERVER: 'SERVER',
    AUTH: 'AUTH',
    VALIDATION: 'VALIDATION'
};

// 创建应用
const app = createApp({
    setup() {
        // ==================== 状态管理 ====================
        const currentView = ref('home');
        const user = ref(null);
        const categories = ref([]);
        const fruits = ref([]);
        const hotFruits = ref([]);
        const newFruits = ref([]);
        const currentFruit = ref(null);
        const cartItems = ref([]);
        const cartCount = ref(0);
        const orders = ref([]);
        const selectedCategory = ref(null);
        const searchKeyword = ref('');
        const quantity = ref(1);
        const selectedCartIds = ref([]);
        const checkoutItems = ref([]);
        const orderStatus = ref(null);
        const currentPage = ref(1);
        const pageSize = ref(12);
        const total = ref(0);
        const sortBy = ref('default');
        const profileTab = ref('info');
        const currentSlide = ref(1);
        const isScrolled = ref(false);
        const showBackTop = ref(false);
        const isLoading = ref(false);
        const isDesktop = ref(window.innerWidth >= DESKTOP_BREAKPOINT);
        
        // 弹窗状态
        const showLogin = ref(false);
        const showRegister = ref(false);
        const showSideMenu = ref(false);
        
        // 表单数据
        const loginForm = ref({ username: '', password: '' });
        const registerForm = ref({ username: '', password: '', confirmPassword: '', phone: '' });
        const orderForm = ref({ receiver: '', phone: '', address: '', remark: '' });
        const profileForm = ref({ receiver: '', phone: '', email: '', address: '' });
        const passwordForm = ref({ oldPassword: '', newPassword: '', confirmPassword: '' });
        
        // Toast提示
        const toast = ref({ show: false, message: '', type: 'success' });
        
        // ==================== 计算属性 ====================
        const totalPages = computed(() => Math.ceil(total.value / pageSize.value));
        const cartTotal = computed(() => cartItems.value
            .filter(item => selectedCartIds.value.includes(item.id))
            .reduce((sum, item) => sum + item.fruitPrice * item.quantity, 0));
        const checkoutTotal = computed(() => checkoutItems.value
            .reduce((sum, item) => sum + item.fruitPrice * item.quantity, 0));
        
        const displayPages = computed(() => {
            const pages = [];
            const tp = totalPages.value;
            const cp = currentPage.value;
            if (tp <= 7) { for (let i = 1; i <= tp; i++) pages.push(i); }
            else {
                pages.push(1);
                if (cp > 3) pages.push('...');
                for (let i = Math.max(2, cp - 1); i <= Math.min(tp - 1, cp + 1); i++) pages.push(i);
                if (cp < tp - 2) pages.push('...');
                pages.push(tp);
            }
            return pages;
        });

        // ==================== 网络请求封装 ====================
        const request = async (url, options = {}, config = {}) => {
            const { timeout = 15000, showError = true, retries = 1 } = config;
            
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), timeout);
            
            let lastError = null;
            
            for (let attempt = 0; attempt < retries; attempt++) {
                try {
                    const response = await fetch(`${API_BASE}${url}`, {
                        headers: { 'Content-Type': 'application/json' },
                        credentials: 'include',
                        signal: controller.signal,
                        ...options
                    });
                    
                    clearTimeout(timeoutId);
                    
                    // 处理 HTTP 错误状态
                    if (!response.ok) {
                        const errorData = await response.json().catch(() => ({}));
                        throw {
                            type: response.status === 401 ? ErrorTypes.AUTH : ErrorTypes.SERVER,
                            status: response.status,
                            message: errorData.message || `服务器错误 (${response.status})`
                        };
                    }
                    
                    const data = await response.json();
                    
                    // 处理业务错误
                    if (data.code === 401) {
                        user.value = null;
                        if (showError) showToast('请先登录', 'error');
                        return data;
                    }
                    
                    return data;
                    
                } catch (error) {
                    clearTimeout(timeoutId);
                    lastError = error;
                    
                    // 判断错误类型
                    if (error.name === 'AbortError') {
                        lastError = { type: ErrorTypes.TIMEOUT, message: '请求超时，请检查网络连接' };
                    } else if (error.type) {
                        lastError = error;
                    } else if (!navigator.onLine) {
                        lastError = { type: ErrorTypes.NETWORK, message: '网络已断开，请检查网络连接' };
                    } else {
                        lastError = { type: ErrorTypes.NETWORK, message: '网络错误，请稍后重试' };
                    }
                    
                    // 如果还有重试次数，等待后重试
                    if (attempt < retries - 1) {
                        await new Promise(resolve => setTimeout(resolve, 1000 * (attempt + 1)));
                        continue;
                    }
                }
            }
            
            // 所有重试都失败
            console.error('Request failed:', url, lastError);
            if (showError) {
                showToast(lastError.message || '请求失败', 'error');
            }
            return { code: 500, message: lastError.message, error: lastError };
        };
        
        // ==================== 工具函数 ====================
        const showToast = (message, type = 'success') => {
            toast.value = { show: true, message, type };
            setTimeout(() => { toast.value.show = false; }, 2500);
        };
        
        const formatSales = (sales) => {
            if (sales >= 10000) return (sales / 10000).toFixed(1) + '万';
            if (sales >= 1000) return (sales / 1000).toFixed(1) + 'k';
            return sales;
        };
        
        const formatDate = (timestamp) => {
            const date = new Date(timestamp);
            return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
        };
        
        const getCategoryName = (id) => {
            const cat = categories.value.find(c => c.id === id);
            return cat ? cat.name : '全部水果';
        };
        
        const handleImageError = (e) => {
            e.target.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect fill="%23f5f5f5" width="100" height="100"/><text x="50" y="55" text-anchor="middle" fill="%23999" font-size="12">图片加载失败</text></svg>';
        };
        
        // ==================== 数据加载函数 ====================
        const loadCategories = async () => {
            const res = await request('/category/list', {}, { showError: false });
            if (res.code === 200) categories.value = res.data;
        };
        
        const loadFruits = async () => {
            isLoading.value = true;
            const params = new URLSearchParams({ pageNum: currentPage.value, pageSize: pageSize.value });
            if (selectedCategory.value) params.append('categoryId', selectedCategory.value);
            if (searchKeyword.value) params.append('keyword', searchKeyword.value);
            if (sortBy.value && sortBy.value !== 'default') params.append('sortBy', sortBy.value);
            const res = await request(`/fruit/list?${params}`);
            isLoading.value = false;
            if (res.code === 200) {
                fruits.value = res.data.list;
                total.value = res.data.total;
            }
        };
        
        const loadHotFruits = async () => {
            const res = await request('/fruit/hot?limit=8', {}, { showError: false });
            if (res.code === 200) hotFruits.value = res.data;
        };
        
        const loadNewFruits = async () => {
            const res = await request('/fruit/new?limit=8', {}, { showError: false });
            if (res.code === 200) newFruits.value = res.data;
        };
        
        const loadFruitDetail = async (id) => {
            isLoading.value = true;
            const res = await request(`/fruit/detail/${id}`);
            isLoading.value = false;
            if (res.code === 200) {
                currentFruit.value = res.data;
            } else {
                showToast('商品不存在或已下架', 'error');
                currentView.value = 'home';
            }
        };
        
        const loadCart = async () => {
            const res = await request('/cart/list', {}, { showError: false });
            if (res.code === 200) cartItems.value = res.data;
        };
        
        const loadCartCount = async () => {
            const res = await request('/cart/list', {}, { showError: false });
            if (res.code === 200) {
                cartCount.value = res.data.length;
            }
        };
        
        const loadOrders = async () => {
            isLoading.value = true;
            let url = '/order/list';
            if (orderStatus.value !== null) url += `?status=${orderStatus.value}`;
            const res = await request(url);
            isLoading.value = false;
            if (res.code === 200) orders.value = res.data;
        };
        
        const loadUserInfo = async () => {
            const res = await request('/user/info', {}, { showError: false });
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

        // ==================== 用户认证 ====================
        const login = async () => {
            if (!loginForm.value.username || !loginForm.value.password) {
                showToast('请输入用户名和密码', 'error');
                return;
            }
            isLoading.value = true;
            const res = await request('/user/login', { method: 'POST', body: JSON.stringify(loginForm.value) });
            isLoading.value = false;
            if (res.code === 200) {
                user.value = res.data;
                showLogin.value = false;
                loginForm.value = { username: '', password: '' };
                showToast('登录成功，欢迎回来！');
                loadCartCount();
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
            const phoneReg = /^1[3-9]\d{9}$/;
            if (!phoneReg.test(registerForm.value.phone)) {
                showToast('请输入正确的手机号', 'error');
                return;
            }
            isLoading.value = true;
            const res = await request('/user/register', { method: 'POST', body: JSON.stringify(registerForm.value) });
            isLoading.value = false;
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
            await request('/user/logout', { method: 'POST' }, { showError: false });
            user.value = null;
            cartCount.value = 0;
            currentView.value = 'home';
            showToast('已安全退出');
        };
        
        const updateProfile = async () => {
            // 邮箱格式校验
            if (profileForm.value.email) {
                const emailReg = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailReg.test(profileForm.value.email)) {
                    showToast('请输入正确的邮箱格式', 'error');
                    return;
                }
            }
            const res = await request('/user/update', { method: 'PUT', body: JSON.stringify({ email: profileForm.value.email }) });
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
            // 收货人姓名校验
            if (profileForm.value.receiver.length < 2 || profileForm.value.receiver.length > 20) {
                showToast('收货人姓名长度应为2-20个字符', 'error');
                return;
            }
            // 手机号格式校验
            const phoneReg = /^1[3-9]\d{9}$/;
            if (!phoneReg.test(profileForm.value.phone)) {
                showToast('请输入正确的手机号', 'error');
                return;
            }
            // 地址长度校验
            if (profileForm.value.address.length < 5 || profileForm.value.address.length > 200) {
                showToast('详细地址长度应为5-200个字符', 'error');
                return;
            }
            const res = await request('/user/update', { 
                method: 'PUT', 
                body: JSON.stringify({ 
                    phone: profileForm.value.phone, 
                    address: profileForm.value.address 
                }) 
            });
            if (res.code === 200) {
                orderForm.value.receiver = profileForm.value.receiver;
                orderForm.value.phone = profileForm.value.phone;
                orderForm.value.address = profileForm.value.address;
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
            const res = await request('/user/password', { method: 'PUT', body: JSON.stringify(passwordForm.value) });
            if (res.code === 200) {
                showToast('密码修改成功');
                passwordForm.value = { oldPassword: '', newPassword: '', confirmPassword: '' };
            } else {
                showToast(res.message || '修改失败', 'error');
            }
        };
        
        // ==================== 购物车操作 ====================
        const addToCart = async (fruitId) => {
            if (!user.value) { showLogin.value = true; return; }
            const res = await request('/cart/add', { method: 'POST', body: JSON.stringify({ fruitId, quantity: quantity.value }) });
            if (res.code === 200) {
                showToast('已加入购物车');
                loadCartCount();
            } else {
                showToast(res.message || '添加失败', 'error');
            }
        };
        
        const quickAddToCart = async (fruit) => {
            if (!user.value) { showLogin.value = true; return; }
            const res = await request('/cart/add', { method: 'POST', body: JSON.stringify({ fruitId: fruit.id, quantity: 1 }) });
            if (res.code === 200) {
                showToast(`${fruit.name} 已加入购物车`);
                loadCartCount();
            } else {
                showToast(res.message || '添加失败', 'error');
            }
        };
        
        const buyNow = async (fruitId) => {
            if (!user.value) { showLogin.value = true; return; }
            if (!orderForm.value.receiver || !orderForm.value.phone || !orderForm.value.address) {
                showToast('请先完善收货地址', 'error');
                currentView.value = 'profile';
                profileTab.value = 'address';
                return;
            }
            // 直接构建结算项，不加入购物车
            checkoutItems.value = [{
                id: null,
                fruitId: currentFruit.value.id,
                fruitName: currentFruit.value.name,
                fruitImage: currentFruit.value.image,
                fruitPrice: currentFruit.value.price,
                quantity: quantity.value
            }];
            // 标记为直接购买模式
            selectedCartIds.value = [];
            currentView.value = 'checkout';
        };
        
        const updateCartQuantity = async (id, qty) => {
            if (qty < 1) { removeFromCart(id); return; }
            const res = await request(`/cart/update/${id}`, { method: 'PUT', body: JSON.stringify({ quantity: qty }) });
            if (res.code === 200) {
                loadCart();
                loadCartCount();
            }
        };
        
        const removeFromCart = async (id) => {
            const res = await request(`/cart/delete/${id}`, { method: 'DELETE' });
            if (res.code === 200) {
                loadCart();
                loadCartCount();
                selectedCartIds.value = selectedCartIds.value.filter(i => i !== id);
                showToast('已从购物车移除');
            }
        };
        
        const batchDelete = async () => {
            if (selectedCartIds.value.length === 0) {
                showToast('请选择要删除的商品', 'error');
                return;
            }
            for (const id of selectedCartIds.value) {
                await request(`/cart/delete/${id}`, { method: 'DELETE' }, { showError: false });
            }
            selectedCartIds.value = [];
            loadCart();
            loadCartCount();
            showToast('已删除选中商品');
        };
        
        const toggleSelectAll = (e) => {
            if (e.target.checked) {
                selectedCartIds.value = cartItems.value.map(item => item.id);
            } else {
                selectedCartIds.value = [];
            }
        };
        
        const checkout = () => {
            if (selectedCartIds.value.length === 0) {
                showToast('请选择要结算的商品', 'error');
                return;
            }
            if (!orderForm.value.receiver || !orderForm.value.phone || !orderForm.value.address) {
                showToast('请先完善收货地址', 'error');
                currentView.value = 'profile';
                profileTab.value = 'address';
                return;
            }
            checkoutItems.value = cartItems.value.filter(item => selectedCartIds.value.includes(item.id));
            currentView.value = 'checkout';
        };

        // ==================== 订单操作 ====================
        const submitOrder = async () => {
            if (!orderForm.value.receiver || !orderForm.value.phone || !orderForm.value.address) {
                showToast('请填写完整的收货信息', 'error');
                return;
            }
            isLoading.value = true;
            
            // 判断是直接购买还是购物车结算
            const isBuyNow = selectedCartIds.value.length === 0 && checkoutItems.value.length > 0;
            
            let res;
            if (isBuyNow) {
                // 直接购买模式：传递商品信息
                res = await request('/order/createDirect', {
                    method: 'POST',
                    body: JSON.stringify({ 
                        fruitId: checkoutItems.value[0].fruitId,
                        quantity: checkoutItems.value[0].quantity,
                        ...orderForm.value 
                    })
                });
            } else {
                // 购物车结算模式
                res = await request('/order/create', {
                    method: 'POST',
                    body: JSON.stringify({ cartIds: selectedCartIds.value, ...orderForm.value })
                });
            }
            
            isLoading.value = false;
            if (res.code === 200) {
                showToast('订单创建成功');
                selectedCartIds.value = [];
                checkoutItems.value = [];
                loadCartCount();
                currentView.value = 'orders';
                loadOrders();
            } else {
                showToast(res.message || '订单创建失败', 'error');
            }
        };
        
        const payOrder = async (id) => {
            const res = await request(`/order/pay/${id}`, { method: 'PUT' });
            if (res.code === 200) {
                showToast('支付成功');
                loadOrders();
            } else {
                showToast(res.message || '支付失败', 'error');
            }
        };
        
        const confirmOrder = async (id) => {
            const res = await request(`/order/confirm/${id}`, { method: 'PUT' });
            if (res.code === 200) {
                showToast('确认收货成功');
                loadOrders();
            } else {
                showToast(res.message || '操作失败', 'error');
            }
        };
        
        const cancelOrder = async (id) => {
            const res = await request(`/order/cancel/${id}`, { method: 'PUT' });
            if (res.code === 200) {
                showToast('订单已取消');
                loadOrders();
            } else {
                showToast(res.message || '取消失败', 'error');
            }
        };
        
        const getStatusText = (status) => {
            const statusMap = { 0: '待付款', 1: '待发货', 2: '待收货', 3: '已完成', 4: '已取消' };
            return statusMap[status] || '未知状态';
        };
        
        // ==================== 导航操作 ====================
        const goHome = () => {
            currentView.value = 'home';
            selectedCategory.value = null;
            searchKeyword.value = '';
        };
        
        const openSideMenu = () => {
            if (!isDesktop.value) {
                showSideMenu.value = true;
            }
        };
        
        const selectCategory = (id) => {
            selectedCategory.value = id;
            sortBy.value = 'default';
            currentPage.value = 1;
            currentView.value = 'list';
            loadFruits();
        };
        
        const viewDetail = (id) => {
            quantity.value = 1;
            loadFruitDetail(id);
            currentView.value = 'detail';
            window.scrollTo({ top: 0, behavior: 'smooth' });
        };
        
        const search = () => {
            currentPage.value = 1;
            currentView.value = 'list';
            loadFruits();
        };
        
        const changePage = (page) => {
            if (page >= 1 && page <= totalPages.value) {
                currentPage.value = page;
                loadFruits();
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        };
        
        const loadMore = () => {
            if (currentPage.value < totalPages.value) {
                currentPage.value++;
                loadFruits();
            }
        };
        
        const scrollToTop = () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        };
        
        // ==================== 事件监听 ====================
        const handleScroll = () => {
            isScrolled.value = window.scrollY > 50;
            showBackTop.value = window.scrollY > 400;
        };
        
        const handleResize = () => {
            isDesktop.value = window.innerWidth >= DESKTOP_BREAKPOINT;
            if (isDesktop.value) {
                showSideMenu.value = false;
            }
        };
        
        // 网络状态监听
        const handleOnline = () => {
            showToast('网络已恢复', 'success');
        };
        
        const handleOffline = () => {
            showToast('网络已断开', 'error');
        };
        
        // Banner轮播
        let slideInterval;
        const startSlideShow = () => {
            slideInterval = setInterval(() => {
                currentSlide.value = currentSlide.value >= 3 ? 1 : currentSlide.value + 1;
            }, 5000);
        };
        
        // 监听视图变化
        watch(currentView, (view) => {
            if (view === 'cart') loadCart();
            if (view === 'orders') loadOrders();
            if (view === 'profile') loadUserInfo();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
        
        // ==================== 生命周期 ====================
        onMounted(() => {
            loadCategories();
            loadHotFruits();
            loadNewFruits();
            loadUserInfo();
            loadCartCount();
            handleResize();
            window.addEventListener('scroll', handleScroll);
            window.addEventListener('resize', handleResize);
            window.addEventListener('online', handleOnline);
            window.addEventListener('offline', handleOffline);
            startSlideShow();
        });
        
        onUnmounted(() => {
            window.removeEventListener('scroll', handleScroll);
            window.removeEventListener('resize', handleResize);
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
            if (slideInterval) clearInterval(slideInterval);
        });
        
        return {
            // 状态
            currentView, user, categories, fruits, hotFruits, newFruits, currentFruit,
            cartItems, cartCount, orders, selectedCategory, searchKeyword, quantity,
            selectedCartIds, checkoutItems, orderStatus, currentPage, totalPages, displayPages,
            sortBy, profileTab, currentSlide, isScrolled, showBackTop, isLoading, isDesktop,
            showLogin, showRegister, showSideMenu, loginForm, registerForm, orderForm, profileForm, passwordForm,
            toast, cartTotal, checkoutTotal,
            // 方法
            formatSales, formatDate, getCategoryName, handleImageError,
            login, register, logout, updateProfile, saveAddress, updatePassword,
            addToCart, quickAddToCart, buyNow, updateCartQuantity, removeFromCart, batchDelete,
            toggleSelectAll, checkout, submitOrder, payOrder, confirmOrder, cancelOrder,
            getStatusText, goHome, openSideMenu, selectCategory, viewDetail, search, changePage, loadMore, scrollToTop,
            loadFruits, loadOrders
        };
    }
});

// 注册全局组件（如果 components.js 已加载）
if (window.AppComponents) {
    Object.entries(window.AppComponents).forEach(([name, component]) => {
        app.component(name, component);
    });
}

// 挂载应用
app.mount('#app');
