const CartStore = {
    cartItems: Vue.ref([]),
    cartCount: Vue.ref(0),
    selectedCartIds: Vue.ref([]),
    checkoutItems: Vue.ref([]),
    quantity: Vue.ref(1),

    cartTotal: Vue.computed(() => CartStore.cartItems.value
        .filter(item => CartStore.selectedCartIds.value.includes(item.id))
        .reduce((sum, item) => sum + item.fruitPrice * item.quantity, 0)),
    
    checkoutTotal: Vue.computed(() => CartStore.checkoutItems.value
        .reduce((sum, item) => sum + item.fruitPrice * item.quantity, 0)),

    async loadCart() {
        const res = await ApiService.cart.list();
        if (res.code === 200) CartStore.cartItems.value = res.data;
    },

    async loadCartCount() {
        const res = await ApiService.cart.list();
        if (res.code === 200) {
            CartStore.cartCount.value = res.data.length;
        }
    },

    async addToCart(fruitId) {
        if (!AuthStore.user.value) {
            AuthStore.showLogin.value = true;
            return false;
        }
        const res = await ApiService.cart.add(fruitId, CartStore.quantity.value);
        if (res.code === 200) {
            AppUtils.showToast('已加入购物车');
            CartStore.loadCartCount();
            return true;
        }
        return false;
    },

    async quickAddToCart(fruit) {
        if (!AuthStore.user.value) {
            AuthStore.showLogin.value = true;
            return false;
        }
        const res = await ApiService.cart.add(fruit.id, 1);
        if (res.code === 200) {
            AppUtils.showToast(`${fruit.name} 已加入购物车`);
            CartStore.loadCartCount();
            return true;
        }
        return false;
    },

    async updateCartQuantity(id, qty) {
        if (qty < 1) {
            CartStore.removeFromCart(id);
            return;
        }
        const res = await ApiService.cart.update(id, qty);
        if (res.code === 200) {
            CartStore.loadCart();
            CartStore.loadCartCount();
        }
    },

    async removeFromCart(id) {
        const res = await ApiService.cart.delete(id);
        if (res.code === 200) {
            CartStore.loadCart();
            CartStore.loadCartCount();
            CartStore.selectedCartIds.value = CartStore.selectedCartIds.value.filter(i => i !== id);
            AppUtils.showToast('已从购物车移除');
        }
    },

    async batchDelete() {
        if (CartStore.selectedCartIds.value.length === 0) {
            AppUtils.showToast('请选择要删除的商品', 'error');
            return false;
        }
        for (const id of CartStore.selectedCartIds.value) {
            await ApiService.cart.delete(id);
        }
        CartStore.selectedCartIds.value = [];
        CartStore.loadCart();
        CartStore.loadCartCount();
        AppUtils.showToast('已删除选中商品');
        return true;
    },

    toggleSelectAll(e) {
        if (e.target.checked) {
            CartStore.selectedCartIds.value = CartStore.cartItems.value.map(item => item.id);
        } else {
            CartStore.selectedCartIds.value = [];
        }
    },

    checkout() {
        if (CartStore.selectedCartIds.value.length === 0) {
            AppUtils.showToast('请选择要结算的商品', 'error');
            return false;
        }
        if (!AuthStore.orderForm.value.receiver || !AuthStore.orderForm.value.phone || !AuthStore.orderForm.value.address) {
            AppUtils.showToast('请先完善收货地址', 'error');
            return 'need_address';
        }
        CartStore.checkoutItems.value = CartStore.cartItems.value.filter(item => CartStore.selectedCartIds.value.includes(item.id));
        return true;
    },

    buyNow(fruitId) {
        if (!AuthStore.user.value) {
            AuthStore.showLogin.value = true;
            return false;
        }
        if (!AuthStore.orderForm.value.receiver || !AuthStore.orderForm.value.phone || !AuthStore.orderForm.value.address) {
            AppUtils.showToast('请先完善收货地址', 'error');
            return 'need_address';
        }
        CartStore.checkoutItems.value = [{
            id: null,
            fruitId: FruitStore.currentFruit.value.id,
            fruitName: FruitStore.currentFruit.value.name,
            fruitImage: FruitStore.currentFruit.value.image,
            fruitPrice: FruitStore.currentFruit.value.price,
            quantity: CartStore.quantity.value
        }];
        CartStore.selectedCartIds.value = [];
        return true;
    }
};
