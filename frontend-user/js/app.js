(function() {
    const { createApp, ref, onMounted, onUnmounted, watch } = Vue;
    const { DESKTOP_BREAKPOINT } = window.AppConfig;
    const { formatSales, formatDate, handleImageError } = window.AppUtils;
    const { setCallbacks } = window.AppApi;
    const { UserStore } = window;
    const { ProductStore } = window;
    const { CartStore } = window;
    const { OrderStore } = window;

    const app = createApp({
        setup() {
            const currentView = ref('home');
            const currentSlide = ref(1);
            const isScrolled = ref(false);
            const showBackTop = ref(false);
            const isDesktop = ref(window.innerWidth >= DESKTOP_BREAKPOINT);
            const showSideMenu = ref(false);
            const toast = ref({ show: false, message: '', type: 'success' });

            const showToast = (message, type = 'success') => {
                toast.value = { show: true, message, type };
                setTimeout(() => { toast.value.show = false; }, 2500);
            };

            setCallbacks(showToast, (user) => { userStore.user.value = user; });

            const userStore = UserStore(showToast);
            const productStore = ProductStore(showToast);
            const cartStore = CartStore(showToast, userStore, productStore);
            const orderStore = OrderStore(showToast, cartStore, userStore);

            const goHome = () => {
                currentView.value = 'home';
                productStore.selectedCategory.value = null;
                productStore.searchKeyword.value = '';
            };

            const openSideMenu = () => {
                if (!isDesktop.value) {
                    showSideMenu.value = true;
                }
            };

            const selectCategory = (id) => {
                productStore.selectCategory(id);
                currentView.value = 'list';
                productStore.loadFruits();
            };

            const viewDetail = async (id) => {
                productStore.quantity.value = 1;
                const success = await productStore.loadFruitDetail(id);
                if (success) {
                    currentView.value = 'detail';
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                } else {
                    currentView.value = 'home';
                }
            };

            const search = () => {
                productStore.search();
                currentView.value = 'list';
                productStore.loadFruits();
            };

            const changePage = (page) => {
                productStore.changePage(page);
                productStore.loadFruits();
                window.scrollTo({ top: 0, behavior: 'smooth' });
            };

            const loadMore = () => {
                productStore.loadMore();
                productStore.loadFruits();
            };

            const scrollToTop = () => {
                window.scrollTo({ top: 0, behavior: 'smooth' });
            };

            const addToCart = async (fruitId) => {
                await cartStore.addToCart(fruitId);
            };

            const quickAddToCart = async (fruit) => {
                await cartStore.quickAddToCart(fruit);
            };

            const buyNow = async (fruitId) => {
                const result = await cartStore.buyNow(fruitId);
                if (result === 'profile') {
                    currentView.value = 'profile';
                    userStore.profileTab.value = 'address';
                } else if (result === 'checkout') {
                    currentView.value = 'checkout';
                }
            };

            const updateCartQuantity = async (id, qty) => {
                await cartStore.updateCartQuantity(id, qty);
            };

            const removeFromCart = async (id) => {
                await cartStore.removeFromCart(id);
            };

            const batchDelete = async () => {
                await cartStore.batchDelete();
            };

            const toggleSelectAll = (e) => {
                cartStore.toggleSelectAll(e.target.checked);
            };

            const checkout = async () => {
                const result = cartStore.checkout();
                if (result === 'profile') {
                    currentView.value = 'profile';
                    userStore.profileTab.value = 'address';
                } else if (result === 'checkout') {
                    currentView.value = 'checkout';
                }
            };

            const submitOrder = async () => {
                const success = await orderStore.submitOrder();
                if (success) {
                    currentView.value = 'orders';
                    orderStore.loadOrders();
                }
            };

            const payOrder = async (id) => {
                await orderStore.payOrder(id);
            };

            const confirmOrder = async (id) => {
                await orderStore.confirmOrder(id);
            };

            const cancelOrder = async (id) => {
                await orderStore.cancelOrder(id);
            };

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

            const handleOnline = () => {
                showToast('网络已恢复', 'success');
            };

            const handleOffline = () => {
                showToast('网络已断开', 'error');
            };

            let slideInterval;
            const startSlideShow = () => {
                slideInterval = setInterval(() => {
                    currentSlide.value = currentSlide.value >= 3 ? 1 : currentSlide.value + 1;
                }, 5000);
            };

            watch(currentView, async (view) => {
                if (view === 'cart') await cartStore.loadCart();
                if (view === 'orders') await orderStore.loadOrders();
                if (view === 'profile') await userStore.loadUserInfo();
                window.scrollTo({ top: 0, behavior: 'smooth' });
            });

            watch(productStore.currentPage, () => {
                productStore.loadFruits();
            });

            watch(orderStore.orderStatus, () => {
                orderStore.loadOrders();
            });

            onMounted(async () => {
                await productStore.loadCategories();
                await productStore.loadHotFruits();
                await productStore.loadNewFruits();
                await userStore.loadUserInfo();
                await cartStore.loadCartCount();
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
                currentView, currentSlide, isScrolled, showBackTop, isDesktop, showSideMenu, toast,
                ...userStore,
                ...productStore,
                ...cartStore,
                ...orderStore,
                formatSales, formatDate, handleImageError,
                goHome, openSideMenu, selectCategory, viewDetail, search, changePage, loadMore, scrollToTop,
                addToCart, quickAddToCart, buyNow, updateCartQuantity, removeFromCart, batchDelete,
                toggleSelectAll, checkout, submitOrder, payOrder, confirmOrder, cancelOrder
            };
        }
    });

    if (window.AppComponents) {
        Object.entries(window.AppComponents).forEach(([name, component]) => {
            app.component(name, component);
        });
    }

    app.mount('#app');
})();
