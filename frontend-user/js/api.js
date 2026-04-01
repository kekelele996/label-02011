(function() {
    const API_BASE = '/api';
    const { ErrorTypes } = window.AppUtils;

    const createRequest = (showToast) => {
        const request = async (url, options = {}, config = {}) => {
            const { timeout = 15000, showError = true, retries = 1 } = config;
            
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), timeout);
            
            let lastError = null;
            
            for (let attempt = 0; attempt < retries; attempt++) {
                try {
                    const response = await fetch(`${API_BASE}${url}`, {
                        headers: { 'Content-Type': 'application/json' },
                        credentials: 'include',
                        signal: controller.signal,
                        ...options
                    });
                    
                    clearTimeout(timeoutId);
                    
                    if (!response.ok) {
                        const errorData = await response.json().catch(() => ({}));
                        throw {
                            type: response.status === 401 ? ErrorTypes.AUTH : ErrorTypes.SERVER,
                            status: response.status,
                            message: errorData.message || `服务器错误 (${response.status})`
                        };
                    }
                    
                    const data = await response.json();
                    
                    if (data.code === 401) {
                        if (showError) showToast('请先登录', 'error');
                        return data;
                    }
                    
                    return data;
                    
                } catch (error) {
                    clearTimeout(timeoutId);
                    lastError = error;
                    
                    if (error.name === 'AbortError') {
                        lastError = { type: ErrorTypes.TIMEOUT, message: '请求超时，请检查网络连接' };
                    } else if (error.type) {
                        lastError = error;
                    } else if (!navigator.onLine) {
                        lastError = { type: ErrorTypes.NETWORK, message: '网络已断开，请检查网络连接' };
                    } else {
                        lastError = { type: ErrorTypes.NETWORK, message: '网络错误，请稍后重试' };
                    }
                    
                    if (attempt < retries - 1) {
                        await new Promise(resolve => setTimeout(resolve, 1000 * (attempt + 1)));
                        continue;
                    }
                }
            }
            
            console.error('Request failed:', url, lastError);
            if (showError) {
                showToast(lastError.message || '请求失败', 'error');
            }
            return { code: 500, message: lastError.message, error: lastError };
        };

        return {
            request,
            
            category: {
                list: () => request('/category/list', {}, { showError: false })
            },
            
            fruit: {
                list: (params = {}) => {
                    const searchParams = new URLSearchParams({ pageNum: params.pageNum || 1, pageSize: params.pageSize || 12 });
                    if (params.categoryId) searchParams.append('categoryId', params.categoryId);
                    if (params.keyword) searchParams.append('keyword', params.keyword);
                    if (params.sortBy && params.sortBy !== 'default') searchParams.append('sortBy', params.sortBy);
                    return request(`/fruit/list?${searchParams}`);
                },
                hot: (limit = 8) => request(`/fruit/hot?limit=${limit}`, {}, { showError: false }),
                new: (limit = 8) => request(`/fruit/new?limit=${limit}`, {}, { showError: false }),
                detail: (id) => request(`/fruit/detail/${id}`)
            },
            
            cart: {
                list: () => request('/cart/list', {}, { showError: false }),
                add: (fruitId, quantity) => request('/cart/add', { method: 'POST', body: JSON.stringify({ fruitId, quantity }) }),
                update: (id, quantity) => request(`/cart/update/${id}`, { method: 'PUT', body: JSON.stringify({ quantity }) }),
                delete: (id) => request(`/cart/delete/${id}`, { method: 'DELETE' })
            },
            
            order: {
                list: (status = null) => {
                    let url = '/order/list';
                    if (status !== null) url += `?status=${status}`;
                    return request(url);
                },
                create: (cartIds, orderForm) => request('/order/create', {
                    method: 'POST',
                    body: JSON.stringify({ cartIds, ...orderForm })
                }),
                createDirect: (fruitId, quantity, orderForm) => request('/order/createDirect', {
                    method: 'POST',
                    body: JSON.stringify({ fruitId, quantity, ...orderForm })
                }),
                pay: (id) => request(`/order/pay/${id}`, { method: 'PUT' }),
                confirm: (id) => request(`/order/confirm/${id}`, { method: 'PUT' }),
                cancel: (id) => request(`/order/cancel/${id}`, { method: 'PUT' })
            },
            
            user: {
                info: () => request('/user/info', {}, { showError: false }),
                login: (form) => request('/user/login', { method: 'POST', body: JSON.stringify(form) }),
                register: (form) => request('/user/register', { method: 'POST', body: JSON.stringify(form) }),
                logout: () => request('/user/logout', { method: 'POST' }, { showError: false }),
                update: (data) => request('/user/update', { method: 'PUT', body: JSON.stringify(data) }),
                updatePassword: (form) => request('/user/password', { method: 'PUT', body: JSON.stringify(form) })
            }
        };
    };

    window.AppApi = { createRequest };
})();
