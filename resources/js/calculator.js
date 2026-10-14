export function calculateLaundryTotal({ items = [], pickupSelected, pickupService }) {
    const lineItems = items.map((item) => {
        const { service, quantity } = item;
        const parsedQuantity = Number(quantity);
        const safeQuantity = Number.isFinite(parsedQuantity) && parsedQuantity > 0 ? parsedQuantity : 0;

        return {
            ...item,
            serviceTotal: Math.round(service.price * safeQuantity),
        };
    });
    const serviceTotal = lineItems.reduce((total, item) => total + item.serviceTotal, 0);
    const pickupTotal = pickupSelected && lineItems.length > 0 ? pickupService.price * 2 : 0;

    return {
        items: lineItems,
        serviceTotal,
        pickupTotal,
        total: serviceTotal + pickupTotal,
    };
}
