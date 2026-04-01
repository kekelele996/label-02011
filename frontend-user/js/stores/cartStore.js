(function() {
    const { ref, computed } = Vue;
    const { cartApi } = window.AppApi;

    const createCartStore = (toast, userStore, productStore) => {
        const cartItems = ref([]);
        const cartCount = ref(0);
        const selectedCartIds = ref([]);
        const checkoutItems = ref([]);

        const cartTotal = computed(() => cartItems.value
            .filter(item => selectedCartIds.value.includes(item.id))
            .reduce((sum, item) => sum + item.fruitPrice * item.quantity, 0));

        const checkoutTotal = computed(() => checkoutItems.value
            .reduce((sum, item) => sum + item.fruitPrice * item.quantity, 0));

        const loadCart = async () => {
            const res = await cartApi.list();
            if (res.code === 200) cartItems.value = res.data;
        };

        const loadCartCount = async () => {
            const res = await cartApi.list();
            if (res.code === 200) {
                cartCount.value = res.data.length;
            }
        };

        const addToCart = async (fruitId) => {
            if (!userStore.user.value) { 
                userStore.showLogin.value = true; 
                return; 
            }
            const res = await cartApi.add(fruitId, productStore.quantity.value);
            if (res.code === 200) {
                toast('已加入购物车');
                await loadCartCount();
            } else {
                toast(res.message || '添加失败', 'error');
            }
        };

        const quickAddToCart = async (fruit) => {
            if (!userStore.user.value) { 
                userStore.showLogin.value = true; 
                return; 
            }
            const res = await cartApi.add(fruit.id, 1);
            if (res.code === 200) {
                toast(`${fruit.name} 已加入购物车`);
                await loadCartCount();
            } else {
                toast(res.message || '添加失败', 'error');
            }
        };

        const buyNow = async (fruitId) => {
            if (!userStore.user.value) { 
                userStore.showLogin.value = true; 
                return; 
            }
            if (!userStore.orderForm.value.receiver || !userStore.orderForm.value.phone || !userStore.orderForm.value.address) {
                toast('请先完善收货地址', 'error');
                return 'profile';
            }
            checkoutItems.value = [{
                id: null,
                fruitId: productStore.currentFruit.value.id,
                fruitName: productStore.currentFruit.value.name,
                fruitImage: productStore.currentFruit.value.image,
                fruitPrice: productStore.currentFruit.value.price,
                quantity: productStore.quantity.value
            }];
            selectedCartIds.value = [];
            return 'checkout';
        };

        const updateCartQuantity = async (id, qty) => {
            if (qty < 1) { 
                await removeFromCart(id); 
                return; 
            }
            const res = await cartApi.update(id, qty);
            if (res.code === 200) {
                await loadCart();
                await loadCartCount();
            }
        };

        const removeFromCart = async (id) => {
            const res = await cartApi.delete(id);
            if (res.code === 200) {
                await loadCart();
                await loadCartCount();
                selectedCartIds.value = selectedCartIds.value.filter(i => i !== id);
                toast('已从购物车移除');
            }
        };

        const batchDelete = async () => {
            if (selectedCartIds.value.length === 0) {
                toast('请选择要删除的商品', 'error');
                return;
            }
            for (const id of selectedCartIds.value) {
                await cartApi.delete(id);
            }
            selectedCartIds.value = [];
            await loadCart();
            await loadCartCount();
            toast('已删除选中商品');
        };

        const toggleSelectAll = (checked) => {
            if (checked) {
                selectedCartIds.value = cartItems.value.map(item => item.id);
            } else {
                selectedCartIds.value = [];
            }
        };

        const checkout = () => {
            if (selectedCartIds.value.length === 0) {
                toast('请选择要结算的商品', 'error');
                return null;
            }
            if (!userStore.orderForm.value.receiver || !userStore.orderForm.value.phone || !userStore.orderForm.value.address) {
                toast('请先完善收货地址', 'error');
                return 'profile';
            }
            checkoutItems.value = cartItems.value.filter(item => selectedCartIds.value.includes(item.id));
            return 'checkout';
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
            buyNow,
            updateCartQuantity,
            removeFromCart,
            batchDelete,
            toggleSelectAll,
            checkout
        };
    };

    window.CartStore = createCartStore;
})();
