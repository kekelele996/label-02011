const FruitStore = {
    categories: Vue.ref([]),
    fruits: Vue.ref([]),
    hotFruits: Vue.ref([]),
    newFruits: Vue.ref([]),
    currentFruit: Vue.ref(null),
    selectedCategory: Vue.ref(null),
    searchKeyword: Vue.ref(''),
    currentPage: Vue.ref(1),
    pageSize: Vue.ref(12),
    total: Vue.ref(0),
    sortBy: Vue.ref('default'),

    totalPages: Vue.computed(() => Math.ceil(FruitStore.total.value / FruitStore.pageSize.value)),
    
    displayPages: Vue.computed(() => {
        const pages = [];
        const tp = FruitStore.totalPages.value;
        const cp = FruitStore.currentPage.value;
        if (tp <= 7) { for (let i = 1; i <= tp; i++) pages.push(i); }
        else {
            pages.push(1);
            if (cp > 3) pages.push('...');
            for (let i = Math.max(2, cp - 1); i <= Math.min(tp - 1, cp + 1); i++) pages.push(i);
            if (cp < tp - 2) pages.push('...');
            pages.push(tp);
        }
        return pages;
    }),

    getCategoryName(id) {
        const cat = FruitStore.categories.value.find(c => c.id === id);
        return cat ? cat.name : '全部水果';
    },

    async loadCategories() {
        const res = await ApiService.category.list();
        if (res.code === 200) FruitStore.categories.value = res.data;
    },

    async loadFruits() {
        const params = { pageNum: FruitStore.currentPage.value, pageSize: FruitStore.pageSize.value };
        if (FruitStore.selectedCategory.value) params.categoryId = FruitStore.selectedCategory.value;
        if (FruitStore.searchKeyword.value) params.keyword = FruitStore.searchKeyword.value;
        if (FruitStore.sortBy.value && FruitStore.sortBy.value !== 'default') params.sortBy = FruitStore.sortBy.value;
        
        const res = await ApiService.fruit.list(params);
        if (res.code === 200) {
            FruitStore.fruits.value = res.data.list;
            FruitStore.total.value = res.data.total;
        }
    },

    async loadHotFruits() {
        const res = await ApiService.fruit.hot(8);
        if (res.code === 200) FruitStore.hotFruits.value = res.data;
    },

    async loadNewFruits() {
        const res = await ApiService.fruit.news(8);
        if (res.code === 200) FruitStore.newFruits.value = res.data;
    },

    async loadFruitDetail(id) {
        const res = await ApiService.fruit.detail(id);
        if (res.code === 200) {
            FruitStore.currentFruit.value = res.data;
        } else {
            AppUtils.showToast('商品不存在或已下架', 'error');
            return false;
        }
        return true;
    },

    resetFilters() {
        FruitStore.selectedCategory.value = null;
        FruitStore.searchKeyword.value = '';
        FruitStore.sortBy.value = 'default';
        FruitStore.currentPage.value = 1;
    },

    changePage(page) {
        if (page >= 1 && page <= FruitStore.totalPages.value) {
            FruitStore.currentPage.value = page;
            FruitStore.loadFruits();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    },

    loadMore() {
        if (FruitStore.currentPage.value < FruitStore.totalPages.value) {
            FruitStore.currentPage.value++;
            FruitStore.loadFruits();
        }
    }
};
