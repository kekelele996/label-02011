

(function() {
    const createProductModule = (api, showToast, cartModule, orderModule, authModule, onSelectCategory, onSearch) => {
        const categories = Vue.ref([]);
        const fruits = Vue.ref([]);
        const hotFruits = Vue.ref([]);
        const newFruits = Vue.ref([]);
        const currentFruit = Vue.ref(null);
        const selectedCategory = Vue.ref(null);
        const searchKeyword = Vue.ref('');
        const quantity = Vue.ref(1);
        const currentPage = Vue.ref(1);
        const pageSize = Vue.ref(12);
        const total = Vue.ref(0);
        const sortBy = Vue.ref('default');

        const totalPages = Vue.computed(() => Math.ceil(total.value / pageSize.value));
        
        const displayPages = Vue.computed(() => {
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

        const loadCategories = async () => {
            const res = await api.category.list();
            if (res.code === 200) categories.value = res.data;
        };

        const loadFruits = async () => {
            const res = await api.fruit.list({
                pageNum: currentPage.value,
                pageSize: pageSize.value,
                categoryId: selectedCategory.value,
                keyword: searchKeyword.value,
                sortBy: sortBy.value
            });
            if (res.code === 200) {
                fruits.value = res.data.list;
                total.value = res.data.total;
            }
        };

        const loadHotFruits = async () => {
            const res = await api.fruit.hot(8);
            if (res.code === 200) hotFruits.value = res.data;
        };

        const loadNewFruits = async () => {
            const res = await api.fruit.new(8);
            if (res.code === 200) newFruits.value = res.data;
        };

        const loadFruitDetail = async (id) => {
            const res = await api.fruit.detail(id);
            if (res.code === 200) {
                currentFruit.value = res.data;
            } else {
                showToast('商品不存在或已下架', 'error');
                return false;
            }
            return true;
        };

        const buyNow = async (fruitId) => {
            if (!authModule.user.value) {
                authModule.showLogin.value = true;
                return;
            }
            if (!orderModule.orderForm.value.receiver || !orderModule.orderForm.value.phone || !orderModule.orderForm.value.address) {
                showToast('请先完善收货地址', 'error');
                return 'profile-address';
            }
            cartModule.checkoutItems.value = [{
                id: null,
                fruitId: currentFruit.value.id,
                fruitName: currentFruit.value.name,
                fruitImage: currentFruit.value.image,
                fruitPrice: currentFruit.value.price,
                quantity: quantity.value
            }];
            cartModule.selectedCartIds.value = [];
            return 'checkout';
        };

        const selectCategory = (id) => {
            selectedCategory.value = id;
            sortBy.value = 'default';
            currentPage.value = 1;
            loadFruits();
            if (onSelectCategory) {
                onSelectCategory(id);
            }
        };

        const search = () => {
            currentPage.value = 1;
            loadFruits();
            if (onSearch) {
                onSearch();
            }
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

        return {
            categories,
            fruits,
            hotFruits,
            newFruits,
            currentFruit,
            selectedCategory,
            searchKeyword,
            quantity,
            currentPage,
            pageSize,
            total,
            sortBy,
            totalPages,
            displayPages,
            loadCategories,
            loadFruits,
            loadHotFruits,
            loadNewFruits,
            loadFruitDetail,
            buyNow,
            selectCategory,
            search,
            changePage,
            loadMore,
            formatSales: window.AppUtils.formatSales,
            getCategoryName: (id) => window.AppUtils.getCategoryName(categories.value, id)
        };
    };

    window.AppProductModule = createProductModule;
})();
