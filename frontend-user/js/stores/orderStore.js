(function() {
    const { ref } = Vue;
    const { orderApi } = window.AppApi;
    const { getStatusText } = window.AppUtils;

    const createOrderStore = (toast, cartStore, userStore) => {
        const orders = ref([]);
        const orderStatus = ref(null);
        const isLoading = ref(false);

        const loadOrders = async () => {
            isLoading.value = true;
            const res = await orderApi.list(orderStatus.value);
            isLoading.value = false;
            if (res.code === 200) orders.value = res.data;
        };

        const submitOrder = async () => {
            if (!userStore.orderForm.value.receiver || !userStore.orderForm.value.phone || !userStore.orderForm.value.address) {
                toast('请填写完整的收货信息', 'error');
                return false;
            }
            isLoading.value = true;
            
            const isBuyNow = cartStore.selectedCartIds.value.length === 0 && cartStore.checkoutItems.value.length > 0;
            
            let res;
            if (isBuyNow) {
                res = await orderApi.createDirect(
                    cartStore.checkoutItems.value[0].fruitId,
                    cartStore.checkoutItems.value[0].quantity,
                    userStore.orderForm.value
                );
            } else {
                res = await orderApi.create(
                    cartStore.selectedCartIds.value,
                    userStore.orderForm.value
                );
            }
            
            isLoading.value = false;
            if (res.code === 200) {
                toast('订单创建成功');
                cartStore.selectedCartIds.value = [];
                cartStore.checkoutItems.value = [];
                await cartStore.loadCartCount();
                return true;
            } else {
                toast(res.message || '订单创建失败', 'error');
                return false;
            }
        };

        const payOrder = async (id) => {
            const res = await orderApi.pay(id);
            if (res.code === 200) {
                toast('支付成功');
                await loadOrders();
            } else {
                toast(res.message || '支付失败', 'error');
            }
        };

        const confirmOrder = async (id) => {
            const res = await orderApi.confirm(id);
            if (res.code === 200) {
                toast('确认收货成功');
                await loadOrders();
            } else {
                toast(res.message || '操作失败', 'error');
            }
        };

        const cancelOrder = async (id) => {
            const res = await orderApi.cancel(id);
            if (res.code === 200) {
                toast('订单已取消');
                await loadOrders();
            } else {
                toast(res.message || '取消失败', 'error');
            }
        };

        return {
            orders,
            orderStatus,
            isLoading,
            loadOrders,
            submitOrder,
            payOrder,
            confirmOrder,
            cancelOrder,
            getStatusText
        };
    };

    window.OrderStore = createOrderStore;
})();
