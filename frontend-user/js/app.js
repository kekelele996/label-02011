const { createApp, ref, computed, onMounted, onUnmounted, watch } = Vue;

const app = createApp({
    setup() {
        const currentView = ref('home');
        const isLoading = ref(false);
        const currentSlide = ref(1);
        const isScrolled = ref(false);
        const showBackTop = ref(false);
        const isDesktop = ref(window.innerWidth >= AppConfig.DESKTOP_BREAKPOINT);
        const showSideMenu = ref(false);

        const handleScroll = () => {
            isScrolled.value = window.scrollY > 50;
            showBackTop.value = window.scrollY > 400;
        };

        const handleResize = () => {
            isDesktop.value = window.innerWidth >= AppConfig.DESKTOP_BREAKPOINT;
            if (isDesktop.value) showSideMenu.value = false;
        };

        const handleOnline = () => AppUtils.showToast('网络已恢复', 'success');
        const handleOffline = () => AppUtils.showToast('网络已断开', 'error');

        let slideInterval;
        const startSlideShow = () => {
            slideInterval = setInterval(() => {
                currentSlide.value = currentSlide.value >= 3 ? 1 : currentSlide.value + 1;
            }, AppConfig.BANNER_SLIDE_INTERVAL);
        };

        const goHome = () => {
            currentView.value = 'home';
            FruitStore.resetFilters();
        };

        const openSideMenu = () => {
            if (!isDesktop.value) showSideMenu.value = true;
        };

        const viewDetail = (id) => {
            CartStore.quantity.value = 1;
            FruitStore.loadFruitDetail(id);
            currentView.value = 'detail';
            window.scrollTo({ top: 0, behavior: 'smooth' });
        };

        const scrollToTop = () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        };

        const selectCategory = (id) => {
            FruitStore.selectedCategory.value = id;
            FruitStore.sortBy.value = 'default';
            FruitStore.currentPage.value = 1;
            currentView.value = 'list';
            FruitStore.loadFruits();
        };

        const searchHandler = () => {
            FruitStore.currentPage.value = 1;
            currentView.value = 'list';
            FruitStore.loadFruits();
        };

        const buyNowHandler = async (fruitId) => {
            const result = CartStore.buyNow(fruitId);
            if (result === 'need_address') {
                currentView.value = 'profile';
                AuthStore.profileTab.value = 'address';
                return;
            }
            if (result) {
                currentView.value = 'checkout';
            }
        };

        const checkoutHandler = () => {
            const result = CartStore.checkout();
            if (result === 'need_address') {
                currentView.value = 'profile';
                AuthStore.profileTab.value = 'address';
                return;
            }
            if (result) {
                currentView.value = 'checkout';
            }
        };

        watch(currentView, async (view) => {
            if (view === 'cart') CartStore.loadCart();
            if (view === 'orders') OrderStore.loadOrders();
            if (view === 'profile') AuthStore.loadUserInfo();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });

        onMounted(() => {
            FruitStore.loadCategories();
            FruitStore.loadHotFruits();
            FruitStore.loadNewFruits();
            AuthStore.loadUserInfo();
            CartStore.loadCartCount();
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
            currentView, isLoading, currentSlide, isScrolled, showBackTop, isDesktop,
            showSideMenu,

            toast: AppUtils.toast,
            user: AuthStore.user,
            showLogin: AuthStore.showLogin,
            showRegister: AuthStore.showRegister,
            profileTab: AuthStore.profileTab,
            loginForm: AuthStore.loginForm,
            registerForm: AuthStore.registerForm,
            orderForm: AuthStore.orderForm,
            profileForm: AuthStore.profileForm,
            passwordForm: AuthStore.passwordForm,

            categories: FruitStore.categories,
            fruits: FruitStore.fruits,
            hotFruits: FruitStore.hotFruits,
            newFruits: FruitStore.newFruits,
            currentFruit: FruitStore.currentFruit,
            selectedCategory: FruitStore.selectedCategory,
            searchKeyword: FruitStore.searchKeyword,
            currentPage: FruitStore.currentPage,
            totalPages: FruitStore.totalPages,
            displayPages: FruitStore.displayPages,
            sortBy: FruitStore.sortBy,

            cartItems: CartStore.cartItems,
            cartCount: CartStore.cartCount,
            quantity: CartStore.quantity,
            selectedCartIds: CartStore.selectedCartIds,
            checkoutItems: CartStore.checkoutItems,
            cartTotal: CartStore.cartTotal,
            checkoutTotal: CartStore.checkoutTotal,

            orders: OrderStore.orders,
            orderStatus: OrderStore.orderStatus,

            formatSales: AppUtils.formatSales,
            formatDate: AppUtils.formatDate,
            getCategoryName: FruitStore.getCategoryName,
            handleImageError: AppUtils.handleImageError,
            getStatusText: AppUtils.getStatusText,

            login: AuthStore.login,
            register: AuthStore.register,
            logout: AuthStore.logout,
            updateProfile: AuthStore.updateProfile,
            saveAddress: AuthStore.saveAddress,
            updatePassword: AuthStore.updatePassword,

            addToCart: CartStore.addToCart,
            quickAddToCart: CartStore.quickAddToCart,
            buyNow: buyNowHandler,
            updateCartQuantity: CartStore.updateCartQuantity,
            removeFromCart: CartStore.removeFromCart,
            batchDelete: CartStore.batchDelete,
            toggleSelectAll: CartStore.toggleSelectAll,
            checkout: checkoutHandler,

            submitOrder: OrderStore.submitOrder,
            payOrder: OrderStore.payOrder,
            confirmOrder: OrderStore.confirmOrder,
            cancelOrder: OrderStore.cancelOrder,

            goHome,
            openSideMenu,
            selectCategory,
            viewDetail,
            search: searchHandler,
            changePage: FruitStore.changePage,
            loadMore: FruitStore.loadMore,
            scrollToTop,
            loadFruits: FruitStore.loadFruits,
            loadOrders: OrderStore.loadOrders
        };
    }
});

if (window.AppComponents) {
    Object.entries(window.AppComponents).forEach(([name, component]) => {
        app.component(name, component);
    });
}

app.mount('#app');
