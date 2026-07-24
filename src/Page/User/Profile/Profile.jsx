import { useEffect, useState } from "react";
import ChangePassword from "../ChangePassword/ChangePassword";
import userService from "../../../Services/userService";
import paymentService from "../../../Services/paymentService";
import PaymentHistoryTable from "../../../components/PaymentHistoryTable/PaymentHistoryTable";
import "./Profile.css";


export default function Profile() {
  const [activeTab, setActiveTab] = useState("profile"); // "profile" or "billing"
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [user, setUser] = useState({
    fullName: "",
    email: ""
  });


  useEffect(() => {

    const fetchUser = async () => {

      try {

        const data = await userService.getMe();

        setUser({
          fullName: data.fullName || "",
          email: data.email || ""
        });

      } catch (error) {

        console.error("Get user information failed:", error);

      }

    };


    fetchUser();

  }, []);

  useEffect(() => {
    if (activeTab === "billing") {
      const loadHistory = async () => {
        try {
          setHistoryLoading(true);
          const response = await paymentService.getInvoices();
          if (response.code === 1000 || response.code === 0) {
            setHistory(response.result);
          }
        } catch (error) {
          console.error("Failed to load invoice history", error);
        } finally {
          setHistoryLoading(false);
        }
      };
      loadHistory();
    }
  }, [activeTab]);


  return (
    <div className="profile-page">
      <div className="profile-tabs" style={{ display: 'flex', gap: '20px', marginBottom: '20px', borderBottom: '1px solid #e2e8f0', paddingBottom: '10px' }}>
        <button
          className={`profile-tab-btn ${activeTab === 'profile' ? 'active' : ''}`}
          onClick={() => setActiveTab('profile')}
          style={{
            background: 'none',
            border: 'none',
            fontSize: '16px',
            fontWeight: '600',
            padding: '8px 16px',
            cursor: 'pointer',
            borderBottom: activeTab === 'profile' ? '3px solid #183b72' : '3px solid transparent',
            color: activeTab === 'profile' ? '#183b72' : '#64748b',
            transition: 'all 0.2s'
          }}
        >
          Personal Information
        </button>
        <button
          className={`profile-tab-btn ${activeTab === 'billing' ? 'active' : ''}`}
          onClick={() => setActiveTab('billing')}
          style={{
            background: 'none',
            border: 'none',
            fontSize: '16px',
            fontWeight: '600',
            padding: '8px 16px',
            cursor: 'pointer',
            borderBottom: activeTab === 'billing' ? '3px solid #183b72' : '3px solid transparent',
            color: activeTab === 'billing' ? '#183b72' : '#64748b',
            transition: 'all 0.2s'
          }}
        >
          Billing & Invoices
        </button>
      </div>

      {activeTab === "profile" ? (
        <>
          <div className="profile-card">

            <h2>
              Personal information
            </h2>

            <p>
              Update your personal details and how others see you.
            </p>


            <div className="profile-grid">

              <div className="profile-input-group">

                <label>
                  Full name
                </label>


                <input
                  value={user.fullName}
                  readOnly
                />

              </div>


              <div className="profile-input-group">

                <label>
                  Email address
                </label>


                <input
                  value={user.email}
                  readOnly
                />

              </div>

            </div>
          </div>
          <ChangePassword />
        </>
      ) : (
        <div className="profile-card">
          <h2>Billing & Invoices</h2>
          <p style={{ color: '#64748b', fontSize: '15px', marginBottom: '20px' }}>
            View your payment history, track invoice status, and complete pending subscriptions.
          </p>
          {historyLoading ? (
            <div style={{ padding: '20px 0', textAlign: 'center', color: '#64748b' }}>Loading invoices...</div>
          ) : (
            <PaymentHistoryTable history={history} />
          )}
        </div>
      )}
    </div>
  );
}