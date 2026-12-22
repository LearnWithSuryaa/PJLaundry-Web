import assert from 'node:assert/strict';
import test from 'node:test';
import { calculateLaundryTotal } from '../../resources/js/lib/calculator.js';

const pickupService = { price: 5000 };

test('calculates a service using fractional quantities', () => {
    const estimate = calculateLaundryTotal({
        items: [{ service: { price: 6000 }, quantity: '2.5' }],
        pickupSelected: false,
        pickupService,
    });

    assert.deepEqual(
        { serviceTotal: estimate.serviceTotal, pickupTotal: estimate.pickupTotal, total: estimate.total },
        { serviceTotal: 15000, pickupTotal: 0, total: 15000 },
    );
});

test('adds the totals for multiple services with separate quantities', () => {
    const estimate = calculateLaundryTotal({
        items: [
            { service: { id: 'regular', price: 6000 }, quantity: '2.5' },
            { service: { id: 'shoes', price: 15000 }, quantity: '2' },
        ],
        pickupSelected: false,
        pickupService,
    });

    assert.deepEqual(
        {
            lineTotals: estimate.items.map(({ service, serviceTotal }) => [service.id, serviceTotal]),
            serviceTotal: estimate.serviceTotal,
            pickupTotal: estimate.pickupTotal,
            total: estimate.total,
        },
        {
            lineTotals: [['regular', 15000], ['shoes', 30000]],
            serviceTotal: 45000,
            pickupTotal: 0,
            total: 45000,
        },
    );
});

test('charges a pickup fee for each leg of the round trip', () => {
    const estimate = calculateLaundryTotal({
        items: [
            { service: { price: 15000 }, quantity: '2.5' },
            { service: { price: 10000 }, quantity: '3' },
        ],
        pickupSelected: true,
        pickupService,
    });

    assert.deepEqual(
        { serviceTotal: estimate.serviceTotal, pickupTotal: estimate.pickupTotal, total: estimate.total },
        { serviceTotal: 67500, pickupTotal: 10000, total: 77500 },
    );
});

test('does not calculate invalid or non-positive item quantities', () => {
    const estimate = calculateLaundryTotal({
        items: [{ service: { price: 20000 }, quantity: '-1' }],
        pickupSelected: false,
        pickupService,
    });

    assert.deepEqual(
        { serviceTotal: estimate.serviceTotal, pickupTotal: estimate.pickupTotal, total: estimate.total },
        { serviceTotal: 0, pickupTotal: 0, total: 0 },
    );
});

test('does not charge pickup when there are no services', () => {
    const estimate = calculateLaundryTotal({
        pickupSelected: true,
        pickupService,
    });

    assert.deepEqual(
        { serviceTotal: estimate.serviceTotal, pickupTotal: estimate.pickupTotal, total: estimate.total },
        { serviceTotal: 0, pickupTotal: 0, total: 0 },
    );
});
