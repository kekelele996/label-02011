

(function() {
    const createOrderModule = (api, showToast, authModule, cartModule) => {
        const orders = Vue.ref([]);
        const orderStatus = Vue.ref(null);
        const orderForm = Vue.ref({ receiver: '', phone: '', address: '', remark: '' });

        const loadOrders = async () => {
            const res = await api.order.list(orderStatus.value);
            if (res.code === 200) orders.value = res.data;
        };

        const submitOrder = async () => {
            if (!orderForm.value.receiver || !orderForm.value.phone || !orderForm.value.address) {
                showToast('请填写完整的收货信息', 'error');
                return;
            }
            
            const isBuyNow = cartModule.selectedCartIds.value.length === 0 && cartModule.checkoutItems.value.length > 0;
            
            let res;
            if (isBuyNow) {
                res = await api.order.createDirect(
                    cartModule.checkoutItems.value[0].fruitId,
                    cartModule.checkoutItems.value[0].quantity,
                    orderForm.value
                );
            } else {
                res = await api.order.create(cartModule.selectedCartIds.value, orderForm.value);
            }
            
            if (res.code === 200) {
                showToast('订单创建成功');
                cartModule.selectedCartIds.value = [];
                cartModule.checkoutItems.value = [];
                cartModule.loadCartCount();
                loadOrders();
                return true;
            } else {
                showToast(res.message || '订单创建失败', 'error');
                return false;
            }
        };

        const payOrder = async (id) => {
            const res = await api.order.pay(id);
            if (res.code === 200) {
                showToast('支付成功');
                loadOrders();
            } else {
                showToast(res.message || '支付失败', 'error');
            }
        };

        const confirmOrder = async (id) => {
            const res = await api.order.confirm(id);
            if (res.code === 200) {
                showToast('确认收货成功');
                loadOrders();
            } else {
                showToast(res.message || '操作失败', 'error');
            }
        };

        const cancelOrder = async (id) => {
            const res = await api.order.cancel(id);
            if (res.code === 200) {
                showToast('订单已取消');
                loadOrders();
            } else {
                showToast(res.message || '取消失败', 'error');
            }
        };

        return {
            orders,
            orderStatus,
            orderForm,
            loadOrders,
            submitOrder,
            payOrder,
            confirmOrder,
            cancelOrder,
            getStatusText: window.AppUtils.getStatusText
        };
    };

    window.AppOrderModule = createOrderModule;
})();
