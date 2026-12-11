import React, { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import {
  LuArrowLeft,
  LuLock,
  LuMapPin,
  LuPlus,
  LuShieldCheck,
  LuShoppingBag,
} from 'react-icons/lu';
import Swal from 'sweetalert2';
import type { AppDispatch } from '../app/store';
import {
  fetchMyCart,
  resetCartStatus,
  selectMyCarts,
  selectMyCartStatus,
} from '../components/feature/carts/cartSlice';
import {
  selectCurrentUser,
  selectUserToken,
} from '../components/feature/auth/authSlice';
import { resetProductStatus, selectAllProducts } from '../components/feature/products/productSlice';
import useCartActions from '../components/hooks/useCartAction';
import CheckoutCard from '../components/checkout/checkoutCard';
import type { CreateAddressInput } from '../components/interfaceContext/Address';
import {
  createAddress,
  fetchMyAddress,
  selectMyAddressError,
  selectMyAddresses,
  selectMyAddressStatus,
} from '../components/feature/addresses/addressSlice';
import { checkoutOrder } from '../components/feature/checkouts/checkoutSlice';

const FREE_SHIPPING_THRESHOLD = 150;
const SHIPPING_FEE = 15;

const Checkout: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();

  // address
  const [addressForm, setAddressForm] = useState<CreateAddressInput>({
    street: '',
    city: '',
    country: '',
    postalCode: '',
    phoneNumber: '',
  });
  const [isAddressLoading, setIsAddressLoading] = useState<boolean>(false);
  const [addressError, setAddressError] = useState<string | null>(null);
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);
  const [showNewAddressForm, setShowNewAddressForm] = useState<boolean>(false);

  const myAddresses = useSelector(selectMyAddresses);
  const myAddressStatus = useSelector(selectMyAddressStatus);
  const myAddressError = useSelector(selectMyAddressError);

  const handleOnChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    setAddressError(null);
    setAddressForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleOnSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsAddressLoading(true);
    setAddressError(null);

    if (!addressForm.street.trim()) {
      setAddressError('Street is require.');
      setIsAddressLoading(false);
      return;
    }

    if (!addressForm.city.trim()) {
      setAddressError('City is require.');
      setIsAddressLoading(false);
      return;
    }

    if (!addressForm.country.trim()) {
      setAddressError('Country is require.');
      setIsAddressLoading(false);
      return;
    }

    if (!addressForm.postalCode.trim()) {
      setAddressError('Postal code is require.');
      setIsAddressLoading(false);
      return;
    }

    if (!addressForm.phoneNumber.trim()) {
      setAddressError('Phone number is require.');
      setIsAddressLoading(false);
      return;
    }

    try {
      const createdAddress = await dispatch(createAddress(addressForm)).unwrap();

      if (createdAddress?.id != null) {
        setSelectedAddressId(createdAddress.id);
      }
      setShowNewAddressForm(false);

      Swal.fire({
        title: 'Successfully',
        text: 'Address created success',
        icon: 'success',
        timer: 2000,
      });

      // Clear form
      setAddressForm({
        street: '',
        city: '',
        country: '',
        postalCode: '',
        phoneNumber: '',
      });
    } catch (error) {
      Swal.fire({
        title: 'Failed',
        text: 'Unable to create address',
        icon: 'error',
        timer: 2000,
      });
      console.log(error);
    } finally {
      setIsAddressLoading(false);
    }
  };

  const currentUser = useSelector(selectCurrentUser);
  const userToken = useSelector(selectUserToken);
  const isAuthenticated = Boolean(currentUser?.id && userToken);

  const myCart = useSelector(selectMyCarts);
  const cartStatus = useSelector(selectMyCartStatus);
  const products = useSelector(selectAllProducts);

  const { handleOnUpdateItemOnCart, handleOnRemoveItemFromCart } = useCartActions();

  // Normalize single Cart vs Cart[]
  const activeCart = Array.isArray(myCart) ? myCart[0] : myCart;
  const items = activeCart?.items ?? [];

  const [isSubmittingOrder, setIsSubmittingOrder] = useState<boolean>(false);

  useEffect(() => {
    if (isAuthenticated && cartStatus === 'idle') {
      dispatch(fetchMyCart());
    }
  }, [dispatch, isAuthenticated, cartStatus]);

  // Fetch user address for select to confirm the order
  useEffect(() => {
    if (isAuthenticated && myAddressStatus === 'idle') {
      dispatch(fetchMyAddress());
    }
  }, [isAuthenticated, myAddressStatus, dispatch]);

  // Auto-select first active address once loaded
  useEffect(() => {
    if (!Array.isArray(myAddresses) || myAddresses.length === 0) return;

    const hasSelected = myAddresses.some((addr) => addr.id === selectedAddressId);
    if (!hasSelected) {
      const firstActive = myAddresses.find((addr) => addr.active) ?? myAddresses[0];
      setSelectedAddressId(firstActive.id);
    }
  }, [myAddresses, selectedAddressId]);

  const selectedAddress = useMemo(
    () => myAddresses.find((addr) => addr.id === selectedAddressId) ?? null,
    [myAddresses, selectedAddressId]
  );

  // Enrich cart items with category & stock from Redux products list
  const productMap = useMemo(() => {
    const map = new Map<number, (typeof products)[number]>();
    products.forEach((p) => map.set(p.id, p));
    return map;
  }, [products]);

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal =
    activeCart?.totalPrice ??
    items.reduce(
      (sum, item) => sum + (item.totalPrice ?? item.product.price * item.quantity),
      0
    );
  const shippingCost =
    subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  const totalAmount = subtotal + shippingCost;

  // Redirect unauthenticated users back to login
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: '/checkout' }} replace />;
  }

  console.log("CartId: ", activeCart?.id);
  console.log("AddressId: ", selectedAddressId);

  const handlePlaceOrder = async () => {
    if (items.length === 0) return;

    if (!selectedAddress) {
      Swal.fire({
        title: 'Select delivery address',
        text: 'Please choose or add an address before confirming your order.',
        icon: 'warning',
      });
      return;
    }

    try {
      setIsSubmittingOrder(true);

      await dispatch(checkoutOrder({
        cartId: activeCart?.id,
        addressId: selectedAddressId
      })).unwrap();

      dispatch(resetCartStatus());
      dispatch(resetProductStatus());

      await Swal.fire({
        title: 'Order placed!',
        text: `Delivering to ${selectedAddress.street}, ${selectedAddress.city}, ${selectedAddress.country}.`,
        icon: 'success',
        confirmButtonColor: '#1f4e3d',
        timer: 1000
      });

      const timeOut = setTimeout(() => {
        navigate('/');
      }, 1000);

      return () => clearTimeout(timeOut);
    } catch (error) {
      Swal.fire({
        title: 'Order failed',
        text: 'Unable to place your order right now. Please try again.',
        icon: 'error',
      });
      console.error(error);
    } finally {
      setIsSubmittingOrder(false);
    }
  };

  

  const shortCartCode = activeCart?.id
    ? `CART #${activeCart.id.slice(0, 7).toUpperCase()}`
    : '';

  return (
    <section className="w-full mx-auto px-4 sm:px-6 md:px-10 lg:px-14 md:pt-6 pt-14 pb-16 space-y-14">
      <div className="mb-8">
        <Link
          to="/products"
          className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-body hover:text-heading transition-colors"
        >
          <LuArrowLeft className="h-3.5 w-3.5" />
          <span>Continue shopping</span>
        </Link>

        <div className="mt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h1 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-heading">
            Shopping bag &amp; checkout
          </h1>
          <span className="self-start sm:self-auto rounded-full bg-canvas border border-border-soft px-3 py-1 text-[11.5px] font-medium text-body">
            Free shipping over ${FREE_SHIPPING_THRESHOLD}
          </span>
        </div>
      </div>

      {/* Empty bag state */}
      {items.length === 0 ? (
        <div className="rounded-2xl border border-border-soft bg-surface p-12 text-center shadow-2xs">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-canvas text-muted">
            <LuShoppingBag className="h-5 w-5" />
          </div>
          <h2 className="font-serif text-xl font-semibold text-heading">
            Your shopping bag is empty
          </h2>
          <p className="mt-1 text-[13px] text-body">
            Add items from the catalog before checking out.
          </p>
          <Link
            to="/products"
            className="mt-5 inline-block rounded-lg bg-primary px-5 py-2.5 text-[13px] font-semibold text-white hover:bg-primary-hover transition-colors"
          >
            Browse catalog
          </Link>
        </div>
      ) : (
        // Main display item
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-6">

            {/* Bag Items */}
            <div className="rounded-2xl border border-border-soft bg-surface p-5 sm:p-6 shadow-2xs">
              <div className="flex items-center justify-between pb-4 border-b border-divider">
                <h2 className="text-[16px] font-bold text-heading">
                  Your bag ({totalItems} {totalItems === 1 ? 'item' : 'items'})
                </h2>
                {shortCartCode && (
                  <span className="font-mono text-[11.5px] tracking-wider text-muted">
                    {shortCartCode}
                  </span>
                )}
              </div>

              <div className="divide-y divide-divider">
                {items.map((item) => {
                  // to get product detail about stock, category, price
                  const fullProduct = productMap.get(item.product.id);
                  const categoryName = fullProduct?.categoryDto?.name ?? 'N/A';
                  const stockCount = fullProduct?.stock ?? 0;
                  const lineTotal =
                    item.totalPrice ?? item.product.price * item.quantity;

                  return (
                    <CheckoutCard
                      key={item.id}
                      item={item}
                      categoryName={categoryName}
                      stockCount={stockCount}
                      lineTotal={lineTotal}
                      onRemoveItem={handleOnRemoveItemFromCart}
                      onUpdateQty={handleOnUpdateItemOnCart}
                    />
                  );
                })}
              </div>
            </div>

            {/* Delivery Address Selection & Add Form */}
            <div className="rounded-2xl border border-border-soft bg-surface p-5 sm:p-6 shadow-2xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-divider">
                <div className="flex items-center gap-2">
                  <LuMapPin className="h-4 w-4 text-primary" />
                  <h2 className="text-[16px] font-bold text-heading">
                    Delivery address
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setAddressError(null);
                    setShowNewAddressForm((prev) => !prev);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border-soft bg-canvas px-3 py-1.5 text-[12px] font-semibold text-heading hover:border-primary transition-colors cursor-pointer"
                >
                  <LuPlus className="h-3.5 w-3.5" />
                  <span>{showNewAddressForm ? 'Cancel new address' : 'Add new address'}</span>
                </button>
              </div>

              {myAddressStatus === 'loading' && myAddresses.length === 0 ? (
                <p className="text-[13px] text-muted py-2">Loading saved addresses...</p>
              ) : myAddressError && myAddresses.length === 0 ? (
                <p className="text-[13px] text-red-600 py-2">{myAddressError}</p>
              ) : myAddresses.length === 0 ? (
                <p className="text-[13px] text-body py-1">
                  No saved addresses found. Add a delivery address below to continue.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {myAddresses.map((addr) => {
                    const isSelected = selectedAddressId === addr.id;
                    const recipientName = addr.userDto?.username ?? currentUser?.username;

                    return (
                      <label
                        key={addr.id}
                        className={`flex items-start gap-3 rounded-xl border p-4 transition-all cursor-pointer ${
                          isSelected
                            ? 'border-primary bg-canvas ring-1 ring-primary'
                            : 'border-border-soft bg-surface hover:border-border-strong'
                        }`}
                      >
                        <input
                          type="radio"
                          name="selectedAddress"
                          value={addr.id}
                          checked={isSelected}
                          onChange={() => setSelectedAddressId(addr.id)}
                          className="mt-1 h-4 w-4 accent-primary cursor-pointer"
                        />
                        <div className="min-w-0 flex-1 space-y-1 text-[13px]">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-heading truncate">
                              {recipientName ? `${recipientName} · ` : ''}
                              Street {addr.street}
                            </span>
                            <span
                              className={`shrink-0 rounded-full px-2 py-0.5 text-[10.5px] font-medium ${
                                addr.active
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : 'bg-canvas text-muted border border-border-soft'
                              }`}
                            >
                              {addr.active ? 'Active' : 'Inactive'}
                            </span>
                          </div>
                          <p className="text-body">
                            {addr.city}, {addr.country} {addr.postalCode}
                          </p>
                          <p className="text-[12px] text-muted tabular-nums">
                            Phone: {addr.phoneNumber}
                          </p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              )}

              {(showNewAddressForm || myAddresses.length === 0) && (
                <form
                  onSubmit={handleOnSubmit}
                  className="mt-4 pt-4 border-t border-divider space-y-3.5"
                >
                  <h3 className="text-[14px] font-semibold text-heading">
                    Add a new address
                  </h3>

                  {addressError && (
                    <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12.5px] text-red-700">
                      {addressError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-[12px] font-medium text-heading mb-1">
                        Street
                      </label>
                      <input
                        type="text"
                        name="street"
                        value={addressForm.street}
                        onChange={handleOnChange}
                        placeholder="e.g. 508"
                        className="w-full rounded-lg border border-border-soft bg-canvas px-3 py-2 text-[13px] text-heading focus:border-primary focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[12px] font-medium text-heading mb-1">
                        City
                      </label>
                      <input
                        type="text"
                        name="city"
                        value={addressForm.city}
                        onChange={handleOnChange}
                        placeholder="e.g. PP"
                        className="w-full rounded-lg border border-border-soft bg-canvas px-3 py-2 text-[13px] text-heading focus:border-primary focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[12px] font-medium text-heading mb-1">
                        Country
                      </label>
                      <input
                        type="text"
                        name="country"
                        value={addressForm.country}
                        onChange={handleOnChange}
                        placeholder="e.g. Cambodia"
                        className="w-full rounded-lg border border-border-soft bg-canvas px-3 py-2 text-[13px] text-heading focus:border-primary focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[12px] font-medium text-heading mb-1">
                        Postal code
                      </label>
                      <input
                        type="text"
                        name="postalCode"
                        value={addressForm.postalCode}
                        onChange={handleOnChange}
                        placeholder="e.g. 12000"
                        className="w-full rounded-lg border border-border-soft bg-canvas px-3 py-2 text-[13px] text-heading focus:border-primary focus:outline-none"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-[12px] font-medium text-heading mb-1">
                        Phone number
                      </label>
                      <input
                        type="text"
                        name="phoneNumber"
                        value={addressForm.phoneNumber}
                        onChange={handleOnChange}
                        placeholder="e.g. 010567684"
                        className="w-full rounded-lg border border-border-soft bg-canvas px-3 py-2 text-[13px] text-heading focus:border-primary focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end pt-1">
                    <button
                      type="submit"
                      disabled={isAddressLoading}
                      className="inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2 text-[12.5px] font-semibold text-white hover:bg-primary-hover disabled:opacity-50 transition-colors cursor-pointer"
                    >
                      {isAddressLoading ? 'Saving address...' : 'Save address'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-4 lg:sticky lg:top-24">
            <div className="rounded-2xl border border-border-soft bg-surface p-5 sm:p-6 shadow-2xs space-y-4">
              <h2 className="text-[16px] font-bold text-heading">
                Order summary
              </h2>

              {selectedAddress && (
                <div className="rounded-xl border border-border-soft bg-canvas p-3 text-[12px] space-y-0.5">
                  <p className="font-semibold text-heading">Delivering to:</p>
                  <p className="text-body">
                    Street {selectedAddress.street}, {selectedAddress.city},{' '}
                    {selectedAddress.country} {selectedAddress.postalCode}
                  </p>
                  <p className="text-muted tabular-nums">
                    Tel: {selectedAddress.phoneNumber}
                  </p>
                </div>
              )}

              <div className="space-y-2.5 border-b border-divider pb-4 text-[13.5px]">
                <div className="flex items-center justify-between">
                  <span className="text-body">Subtotal</span>
                  <span className="font-semibold tabular-nums text-heading">
                    ${subtotal.toFixed(2)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-body">Express courier shipping</span>
                  <span className="font-semibold tabular-nums text-heading">
                    ${shippingCost.toFixed(2)}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[14.5px] font-semibold text-heading">
                  Total amount
                </span>
                <span className="text-xl font-bold tabular-nums text-heading">
                  ${totalAmount.toFixed(2)}
                </span>
              </div>

              <button
                type="button"
                disabled={isSubmittingOrder || items.length === 0}
                onClick={handlePlaceOrder}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-primary py-3 text-[13.5px] font-semibold text-white hover:bg-primary-hover disabled:opacity-50 transition-colors cursor-pointer"
              >
                <LuLock className="h-3.5 w-3.5" />
                <span>
                  {isSubmittingOrder
                    ? 'Placing order...'
                    : `Place order · $${totalAmount.toFixed(2)}`}
                </span>
              </button>

              <div className="flex items-center gap-2 pt-1 text-[11.5px] text-muted">
                <LuShieldCheck className="h-4 w-4 shrink-0 text-primary" />
                <span>30-day complimentary returns &amp; order tracking</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default Checkout;