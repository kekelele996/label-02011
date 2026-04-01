const OrderStore = {
    orders: Vue.ref([]),
    orderStatus: Vue.ref(null),

    async loadOrders() {
        const res = await ApiService.order.list(OrderStore.orderStatus.value);
        if (res.code === 200) OrderStore.orders.value = res.data;
    },

    async submitOrder() {
        if (!AuthStore.orderForm.value.receiver || !AuthStore.orderForm.value.phone || !AuthStore.orderForm.value.address) {
            AppUtils.showToast('请填写完整的收货信息', 'error');
            return false;
        }
        
        const isBuyNow = CartStore.selectedCartIds.value.length === 0 && CartStore.checkoutItems.value.length > 0;
        
        let res;
        if (isBuyNow) {
            res = await ApiService.order.createDirect(
                CartStore.checkoutItems.value[0].fruitId,
                CartStore.checkoutItems.value[0].quantity,
                AuthStore.orderForm.value
            );
        } else {
            res = await ApiService.order.create(
                CartStore.selectedCartIds.value,
                AuthStore.orderForm.value
            );
        }
        
        if (res.code === 200) {
            AppUtils.showToast('订单创建成功');
            CartStore.selectedCartIds.value = [];
            CartStore.checkoutItems.value = [];
            CartStore.loadCartCount();
            OrderStore.loadOrders();
            return true;
        }
        return false;
    },

    async payOrder(id) {
        const res = await ApiService.order.pay(id);
        if (res.code === 200) {
            AppUtils.showToast('支付成功');
            OrderStore.loadOrders();
            return true;
        }
        return false;
    },

    async confirmOrder(id) {
        const res = await ApiService.order.confirm(id);
        if (res.code === 200) {
            AppUtils.showToast('确认收货成功');
            OrderStore.loadOrders();
            return true;
        }
        return false;
    },

    async cancelOrder(id) {
        const res = await ApiService.order.cancel(id);
        if (res.code === 200) {
            AppUtils.showToast('订单已取消');
            OrderStore.loadOrders();
            return true;
        }
        return false;
    }
};
