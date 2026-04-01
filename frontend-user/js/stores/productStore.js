(function() {
    const { ref, computed } = Vue;
    const { categoryApi, fruitApi } = window.AppApi;
    const { getCategoryName } = window.AppUtils;

    const createProductStore = (toast) => {
        const categories = ref([]);
        const fruits = ref([]);
        const hotFruits = ref([]);
        const newFruits = ref([]);
        const currentFruit = ref(null);
        const selectedCategory = ref(null);
        const searchKeyword = ref('');
        const quantity = ref(1);
        const currentPage = ref(1);
        const pageSize = ref(12);
        const total = ref(0);
        const sortBy = ref('default');
        const isLoading = ref(false);

        const totalPages = computed(() => Math.ceil(total.value / pageSize.value));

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

        const loadCategories = async () => {
            const res = await categoryApi.list();
            if (res.code === 200) categories.value = res.data;
        };

        const loadFruits = async () => {
            isLoading.value = true;
            const res = await fruitApi.list({
                pageNum: currentPage.value,
                pageSize: pageSize.value,
                categoryId: selectedCategory.value,
                keyword: searchKeyword.value,
                sortBy: sortBy.value
            });
            isLoading.value = false;
            if (res.code === 200) {
                fruits.value = res.data.list;
                total.value = res.data.total;
            }
        };

        const loadHotFruits = async () => {
            const res = await fruitApi.hot(8);
            if (res.code === 200) hotFruits.value = res.data;
        };

        const loadNewFruits = async () => {
            const res = await fruitApi.new(8);
            if (res.code === 200) newFruits.value = res.data;
        };

        const loadFruitDetail = async (id) => {
            isLoading.value = true;
            const res = await fruitApi.detail(id);
            isLoading.value = false;
            if (res.code === 200) {
                currentFruit.value = res.data;
            } else {
                toast('商品不存在或已下架', 'error');
                return false;
            }
            return true;
        };

        const selectCategory = (id) => {
            selectedCategory.value = id;
            sortBy.value = 'default';
            currentPage.value = 1;
        };

        const search = () => {
            currentPage.value = 1;
        };

        const changePage = (page) => {
            if (page >= 1 && page <= totalPages.value) {
                currentPage.value = page;
            }
        };

        const loadMore = () => {
            if (currentPage.value < totalPages.value) {
                currentPage.value++;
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
            totalPages,
            displayPages,
            sortBy,
            isLoading,
            loadCategories,
            loadFruits,
            loadHotFruits,
            loadNewFruits,
            loadFruitDetail,
            selectCategory,
            search,
            changePage,
            loadMore,
            getCategoryName: (id) => getCategoryName(id, categories.value)
        };
    };

    window.ProductStore = createProductStore;
})();
