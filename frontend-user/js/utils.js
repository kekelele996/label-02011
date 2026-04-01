const AppUtils = {
    toast: Vue.ref({ show: false, message: '', type: 'success' }),

    showToast(message, type = 'success') {
        this.toast.value = { show: true, message, type };
        setTimeout(() => { this.toast.value.show = false; }, AppConfig.TOAST_DURATION);
    },

    formatSales(sales) {
        if (sales >= 10000) return (sales / 10000).toFixed(1) + '万';
        if (sales >= 1000) return (sales / 1000).toFixed(1) + 'k';
        return sales;
    },

    formatDate(timestamp) {
        const date = new Date(timestamp);
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
    },

    getStatusText(status) {
        const statusMap = { 0: '待付款', 1: '待发货', 2: '待收货', 3: '已完成', 4: '已取消' };
        return statusMap[status] || '未知状态';
    },

    handleImageError(e) {
        e.target.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect fill="%23f5f5f5" width="100" height="100"/><text x="50" y="55" text-anchor="middle" fill="%23999" font-size="12">图片加载失败</text></svg>';
    },

    validatePhone(phone) {
        const phoneReg = /^1[3-9]\d{9}$/;
        return phoneReg.test(phone);
    },

    validateEmail(email) {
        const emailReg = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailReg.test(email);
    }
};
