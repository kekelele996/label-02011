(function() {
    const { createApp, ref, computed, onMounted, onUnmounted, watch } = Vue;
    const { DESKTOP_BREAKPOINT, handleImageError, formatDate } = window.AppUtils;

    const app = createApp({
        setup() {
            const toast = ref({ show: false, message: '', type: 'success' });
            const currentView = ref('home');
            const currentSlide = ref(1);
            const isScrolled = ref(false);
            const showBackTop = ref(false);
            const isLoading = ref(false);
            const isDesktop = ref(window.innerWidth >= DESKTOP_BREAKPOINT);
            const showSideMenu = ref(false);

            const showToast = (message, type = 'success') => {
                toast.value = { show: true, message, type };
                setTimeout(() => { toast.value.show = false; }, 2500);
            };

            const api = window.AppApi.createRequest(showToast);
            const authModule = window.AppAuthModule(api, showToast);
            const cartModule = window.AppCartModule(api, showToast, authModule);
            const orderModule = window.AppOrderModule(api, showToast, authModule, cartModule);
            const onSelectCategory = () => {
                currentView.value = 'list';
            };
            const onSearch = () => {
                currentView.value = 'list';
            };
            const productModule = window.AppProductModule(api, showToast, cartModule, orderModule, authModule, onSelectCategory, onSearch);

            Vue.watch(authModule.user, (user) => {
                if (user) {
                    orderModule.orderForm.value.phone = user.phone || '';
                    orderModule.orderForm.value.address = user.address || '';
                    orderModule.orderForm.value.receiver = user.username || '';
                }
            });

            const goHome = () => {
                currentView.value = 'home';
                productModule.selectedCategory.value = null;
                productModule.searchKeyword.value = '';
            };

            const openSideMenu = () => {
                if (!isDesktop.value) {
                    showSideMenu.value = true;
                }
            };

            const viewDetail = (id) => {
                productModule.quantity.value = 1;
                productModule.loadFruitDetail(id);
                currentView.value = 'detail';
                window.scrollTo({ top: 0, behavior: 'smooth' });
            };

            const checkout = () => {
                if (cartModule.selectedCartIds.value.length === 0) {
                    showToast('请选择要结算的商品', 'error');
                    return;
                }
                if (!orderModule.orderForm.value.receiver || !orderModule.orderForm.value.phone || !orderModule.orderForm.value.address) {
                    showToast('请先完善收货地址', 'error');
                    currentView.value = 'profile';
                    authModule.profileTab.value = 'address';
                    return;
                }
                cartModule.checkoutItems.value = cartModule.cartItems.value.filter(item => 
                    cartModule.selectedCartIds.value.includes(item.id)
                );
                currentView.value = 'checkout';
            };

            const scrollToTop = () => {
                window.scrollTo({ top: 0, behavior: 'smooth' });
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

            const handleOnline = () => showToast('网络已恢复', 'success');
            const handleOffline = () => showToast('网络已断开', 'error');

            let slideInterval;
            const startSlideShow = () => {
                slideInterval = setInterval(() => {
                    currentSlide.value = currentSlide.value >= 3 ? 1 : currentSlide.value + 1;
                }, 5000);
            };

            watch(currentView, (view) => {
                if (view === 'cart') cartModule.loadCart();
                if (view === 'orders') orderModule.loadOrders();
                if (view === 'profile') authModule.loadUserInfo();
                window.scrollTo({ top: 0, behavior: 'smooth' });
            });

            const handleBuyNow = async (fruitId) => {
                const result = await productModule.buyNow(fruitId);
                if (result === 'checkout') {
                    currentView.value = 'checkout';
                } else if (result === 'profile-address') {
                    currentView.value = 'profile';
                    authModule.profileTab.value = 'address';
                }
            };

            onMounted(() => {
                productModule.loadCategories();
                productModule.loadHotFruits();
                productModule.loadNewFruits();
                authModule.loadUserInfo();
                cartModule.loadCartCount();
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
                currentView,
                currentSlide,
                isScrolled,
                showBackTop,
                isLoading,
                isDesktop,
                showSideMenu,
                toast,
                ...authModule,
                ...cartModule,
                ...orderModule,
                ...productModule,
                formatDate,
                handleImageError,
                goHome,
                openSideMenu,
                viewDetail,
                checkout,
                scrollToTop,
                buyNow: handleBuyNow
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
