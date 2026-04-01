(function() {
    const createCartModule = (api, showToast, authModule) => {
        const cartItems = Vue.ref([]);
        const cartCount = Vue.ref(0);
        const selectedCartIds = Vue.ref([]);
        const checkoutItems = Vue.ref([]);

        const cartTotal = Vue.computed(() => cartItems.value
            .filter(item => selectedCartIds.value.includes(item.id))
            .reduce((sum, item) => sum + item.fruitPrice * item.quantity, 0));

        const checkoutTotal = Vue.computed(() => checkoutItems.value
            .reduce((sum, item) => sum + item.fruitPrice * item.quantity, 0));

        const loadCart = async () => {
            const res = await api.cart.list();
            if (res.code === 200) cartItems.value = res.data;
        };

        const loadCartCount = async () => {
            const res = await api.cart.list();
            if (res.code === 200) {
                cartCount.value = res.data.length;
            }
        };

        const addToCart = async (fruitId, quantity = 1) => {
            if (!authModule.user.value) {
                authModule.showLogin.value = true;
                return;
            }
            const res = await api.cart.add(fruitId, quantity);
            if (res.code === 200) {
                showToast('已加入购物车');
                loadCartCount();
            } else {
                showToast(res.message || '添加失败', 'error');
            }
        };

        const quickAddToCart = async (fruit) => {
            if (!authModule.user.value) {
                authModule.showLogin.value = true;
                return;
            }
            const res = await api.cart.add(fruit.id, 1);
            if (res.code === 200) {
                showToast(`${fruit.name} 已加入购物车`);
                loadCartCount();
            } else {
                showToast(res.message || '添加失败', 'error');
            }
        };

        const updateCartQuantity = async (id, qty) => {
            if (qty < 1) {
                removeFromCart(id);
                return;
            }
            const res = await api.cart.update(id, qty);
            if (res.code === 200) {
                loadCart();
                loadCartCount();
            }
        };

        const removeFromCart = async (id) => {
            const res = await api.cart.delete(id);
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
                await api.cart.delete(id);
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

        return {
            cartItems,
            cartCount,
            selectedCartIds,
            checkoutItems,
            cartTotal,
            checkoutTotal,
            loadCart,
            loadCartCount,
            addToCart,
            quickAddToCart,
            updateCartQuantity,
            removeFromCart,
            batchDelete,
            toggleSelectAll
        };
    };

    window.AppCartModule = createCartModule;
})();
