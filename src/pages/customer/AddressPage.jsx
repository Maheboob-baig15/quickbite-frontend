import { useEffect, useState } from "react";
import {
  MapPin,
  Plus,
  Pencil,
  Trash2,
  Home,
  BriefcaseBusiness,
  MapPinned,
  Star,
  ArrowLeft,
  X,
  Phone,
  User,
  Map,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import "./AddressPage.css";

function AddressPage() {
  const { user } = useAuth();

  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);
  const [error, setError] = useState("");

  const initialFormData = {
    type: "HOME",
    name: user?.name || "",
    mobile: user?.phone || "",
    addressLine: "",
    city: "",
    state: "",
    pincode: "",
    landmark: "",
    isDefault: false,
  };

  const [formData, setFormData] = useState(initialFormData);

  const normalizeAddress = (addr) => ({
    ...addr,
    type: addr.type || "HOME",
    isDefault: Boolean(addr.isDefault ?? addr.default),
  });

  const fetchAddresses = async () => {
    if (!user?.userId) return;
    try {
      setLoading(true);
      const response = await api.get(`/addresses/user/${user.userId}`);
      setAddresses(response.data.map(normalizeAddress));
    } catch (err) {
      console.error("Failed to load addresses:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAddresses();
  }, [user?.userId]);

  const handleAddAddress = () => {
    setEditingAddress(null);
    setFormData(initialFormData);
    setError("");
    setShowForm(true);
  };

  const handleEditAddress = (address) => {
    setEditingAddress(address);
    setFormData({
      type: address.type || "HOME",
      name: address.name || "",
      mobile: address.mobile || "",
      addressLine: address.addressLine || "",
      city: address.city || "",
      state: address.state || "",
      pincode: address.pincode || "",
      landmark: address.landmark || "",
      isDefault: Boolean(address.isDefault),
    });
    setError("");
    setShowForm(true);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    let updatedValue = type === "checkbox" ? checked : value;

    if (name === "mobile") {
      updatedValue = value.replace(/\D/g, "").slice(0, 10);
    }
    if (name === "pincode") {
      updatedValue = value.replace(/\D/g, "").slice(0, 6);
    }

    setFormData((prev) => ({ ...prev, [name]: updatedValue }));
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.name.trim()) {
      setError("Please enter your name.");
      return;
    }
    if (formData.mobile.length !== 10) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }
    if (!formData.addressLine.trim()) {
      setError("Please enter your complete address.");
      return;
    }
    if (!formData.city.trim()) {
      setError("Please enter your city.");
      return;
    }
    if (!formData.state.trim()) {
      setError("Please enter your state.");
      return;
    }
    if (formData.pincode.length !== 6) {
      setError("Please enter a valid 6-digit PIN code.");
      return;
    }

    const payload = {
      userId: user.userId,
      type: formData.type,
      name: formData.name.trim(),
      mobile: formData.mobile,
      addressLine: formData.addressLine.trim(),
      city: formData.city.trim(),
      state: formData.state.trim(),
      pincode: formData.pincode,
      landmark: formData.landmark.trim(),
      default: formData.isDefault || addresses.length === 0,
      isDefault: formData.isDefault || addresses.length === 0,
    };

    try {
      setSaving(true);
      if (editingAddress) {
        await api.put(`/addresses/${editingAddress.id}`, payload);
      } else {
        await api.post("/addresses", payload);
      }
      await fetchAddresses();
      setShowForm(false);
      setFormData(initialFormData);
      setEditingAddress(null);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to save address. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAddress = async (id) => {
    try {
      await api.delete(`/addresses/${id}`);
      await fetchAddresses();
    } catch (err) {
      console.error("Failed to delete address:", err);
    }
  };

  const handleSetDefault = async (targetAddress) => {
    try {
      await Promise.all(
        addresses.map((addr) =>
          api.put(`/addresses/${addr.id}`, {
            userId: user.userId,
            type: addr.type || "HOME",
            name: addr.name || user?.name || "",
            mobile: addr.mobile || user?.phone || "",
            addressLine: addr.addressLine,
            city: addr.city,
            state: addr.state,
            pincode: addr.pincode,
            landmark: addr.landmark || "",
            default: addr.id === targetAddress.id,
            isDefault: addr.id === targetAddress.id,
          })
        )
      );
      await fetchAddresses();
    } catch (err) {
      console.error("Failed to set default address:", err);
    }
  };

  const getAddressIcon = (type) => {
    if (type === "HOME") return <Home size={21} />;
    if (type === "WORK") return <BriefcaseBusiness size={21} />;
    return <MapPinned size={21} />;
  };

  return (
    <div className="address-page">
      <div className="address-container">
        <Link to="/profile" className="address-back">
          <ArrowLeft size={18} />
          Back to profile
        </Link>

        <div className="address-page-header">
          <div>
            <p className="address-badge">DELIVERY ADDRESSES</p>
            <h1>My addresses</h1>
            <p>Manage your delivery addresses for faster checkout.</p>
          </div>

          <button
            type="button"
            className="add-address-btn"
            onClick={handleAddAddress}
          >
            <Plus size={19} />
            Add new address
          </button>
        </div>

        {loading ? (
          <div className="empty-address">
            <p>Loading your addresses...</p>
          </div>
        ) : addresses.length === 0 ? (
          <div className="empty-address">
            <div className="empty-address-icon">
              <MapPin size={34} />
            </div>
            <h2>No addresses saved yet</h2>
            <p>Add your delivery address to make checkout faster.</p>
            <button type="button" onClick={handleAddAddress}>
              <Plus size={18} />
              Add your first address
            </button>
          </div>
        ) : (
          <div className="address-grid">
            {addresses.map((address) => (
              <div
                className={
                  address.isDefault
                    ? "address-item default-address"
                    : "address-item"
                }
                key={address.id}
              >
                <div className="address-item-top">
                  <div className="address-type">
                    <div className="address-type-icon">
                      {getAddressIcon(address.type)}
                    </div>
                    <div>
                      <span>{address.type}</span>
                      {address.isDefault && <small>DEFAULT</small>}
                    </div>
                  </div>

                  <div className="address-actions">
                    <button
                      type="button"
                      onClick={() => handleEditAddress(address)}
                      title="Edit address"
                    >
                      <Pencil size={17} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteAddress(address.id)}
                      title="Delete address"
                      className="delete-address"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>

                <div className="address-details">
                  <h3>{address.name || user?.name}</h3>
                  <p>{address.addressLine}</p>
                  <p>
                    {address.city}, {address.state}
                  </p>
                  <p>PIN: {address.pincode}</p>
                  {address.landmark && <p>Landmark: {address.landmark}</p>}
                  {address.mobile && (
                    <p className="address-mobile">
                      <Phone size={15} />
                      {address.mobile}
                    </p>
                  )}
                </div>

                {!address.isDefault && (
                  <button
                    type="button"
                    className="set-default-btn"
                    onClick={() => handleSetDefault(address)}
                  >
                    <Star size={16} />
                    Set as default
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {showForm && (
        <div className="address-modal-overlay">
          <div className="address-modal">
            <div className="modal-header">
              <div>
                <h2>{editingAddress ? "Edit address" : "Add new address"}</h2>
                <p>Enter your delivery details below.</p>
              </div>
              <button
                type="button"
                className="close-modal"
                onClick={() => setShowForm(false)}
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Address type</label>
                <div className="address-type-options">
                  {["HOME", "WORK", "OTHER"].map((type) => (
                    <button
                      type="button"
                      key={type}
                      className={
                        formData.type === type
                          ? "address-type-option active"
                          : "address-type-option"
                      }
                      onClick={() => setFormData({ ...formData, type })}
                    >
                      {type === "HOME" && <Home size={18} />}
                      {type === "WORK" && <BriefcaseBusiness size={18} />}
                      {type === "OTHER" && <MapPinned size={18} />}
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Full name</label>
                  <div className="form-input-icon">
                    <User size={18} />
                    <input
                      type="text"
                      name="name"
                      placeholder="Enter your full name"
                      value={formData.name}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Mobile number</label>
                  <div className="form-input-icon">
                    <Phone size={18} />
                    <input
                      type="text"
                      name="mobile"
                      inputMode="numeric"
                      placeholder="10-digit mobile number"
                      value={formData.mobile}
                      onChange={handleChange}
                    />
                  </div>
                </div>
              </div>

              <div className="form-group">
                <label>Complete address</label>
                <div className="form-input-icon textarea-icon">
                  <textarea
                    name="addressLine"
                    placeholder="House number, street, area"
                    value={formData.addressLine}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>City</label>
                  <input
                    type="text"
                    name="city"
                    placeholder="Enter city"
                    value={formData.city}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group">
                  <label>State</label>
                  <input
                    type="text"
                    name="state"
                    placeholder="Enter state"
                    value={formData.state}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>PIN code</label>
                  <input
                    type="text"
                    name="pincode"
                    inputMode="numeric"
                    placeholder="6-digit PIN code"
                    value={formData.pincode}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group">
                  <label>
                    Landmark <span className="optional">Optional</span>
                  </label>
                  <input
                    type="text"
                    name="landmark"
                    placeholder="Nearby landmark"
                    value={formData.landmark}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <label className="default-checkbox">
                <input
                  type="checkbox"
                  name="isDefault"
                  checked={formData.isDefault}
                  onChange={handleChange}
                />
                <span>Set as my default delivery address</span>
              </label>

              {error && <div className="address-form-error">{error}</div>}

              <div className="modal-buttons">
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="save-address-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingAddress
                    ? "Update address"
                    : "Save address"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AddressPage;