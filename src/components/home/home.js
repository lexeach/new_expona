import React, { useEffect, useState } from "react";
import { Buffer } from "buffer";
import Web3 from "web3";
import { ICU, USDT } from "../../utils/web3.js";
import Footer from "../Footer.js";

const Dashboard = () => {
  // Ensure Buffer is available globally for web3/contract compatibility
  if (typeof window !== "undefined") {
    window.Buffer = Buffer;
  }

  const [web3] = useState(new Web3(window.ethereum || Web3.givenProvider || "http://localhost:7545"));

  const [account, setAccount] = useState("");
  const [registration_Free, setRegistrationFee] = useState();
  const [currUserID, setCurrUserID] = useState();
  const [getNextReward, setGetNextReward] = useState();
  const [level_income, setLevel_income] = useState();
  const [tokenReward, setTokenReward] = useState();
  const [tokenPrice, setTokenPrice] = useState();

  const [userId, setUserId] = useState();
  const [userReferrerID, setUserReferrerID] = useState();
  const [userReferredUsers, setUserReferredUsers] = useState();
  const [userIncome, setUserIncome] = useState();
  const [userAutoPoolPayReceived, setUserAutoPoolPayReceived] = useState();
  const [userAutopoolPayReciever, setUserAutopoolPayReciever] = useState();
  const [userLevelIncomeReceived, setUserLevelIncomeReceived] = useState();
  const [copied, setCopied] = useState(false);
  const [isExist, setIsExist] = useState(false);
  const [regTime, setRegTime] = useState("");

  const [referrerId, setReferrerId] = useState("");
  const [loading, setLoading] = useState(false);

  // Load Blockchain Data
  useEffect(() => {
    async function load() {
      try {
        const accounts = await web3.eth.requestAccounts();
        if (!accounts || accounts.length === 0) {
          alert("Please install or unlock MetaMask");
          return;
        }

        const currentAccount = accounts[0];
        setAccount(currentAccount);

        let NEW_CBC_ROI = new web3.eth.Contract(ICU.ABI, ICU.address);
        
        // Use currentAccount directly here because state 'account' isn't updated yet
        let RegistrationFee = await NEW_CBC_ROI.methods.REGESTRATION_FESS().call();
        const convert_regfee = Number(web3.utils.fromWei(RegistrationFee, "ether")).toFixed(2);
        setRegistrationFee(convert_regfee);

        let currId = await NEW_CBC_ROI.methods.currUserID().call();
        setCurrUserID(currId);

        let nextRewared = await NEW_CBC_ROI.methods.getNextReward().call();
        setGetNextReward(Number(web3.utils.fromWei(nextRewared, "ether")).toFixed(2));

        let levelInc = await NEW_CBC_ROI.methods.level_income().call();
        setLevel_income(Number(web3.utils.fromWei(levelInc, "ether")).toFixed(2));

        let tPrice = await NEW_CBC_ROI.methods.tokenPrice().call();
        setTokenPrice(Number(web3.utils.fromWei(tPrice, "ether")).toFixed(2));

        let registTime = await NEW_CBC_ROI.methods.regTime(currentAccount).call();
        setRegTime(await epochToDate(registTime));

        let tReward = await NEW_CBC_ROI.methods.tokenReward().call();
        setTokenReward(Number(web3.utils.fromWei(tReward, "ether")).toFixed(2));

        let users = await NEW_CBC_ROI.methods.users(currentAccount).call();
        setIsExist(users.isExist);
        setUserId(users.id);
        setUserReferrerID(users.referrerID);
        setUserReferredUsers(users.referredUsers);
        setUserIncome(Number(web3.utils.fromWei(users.income, "ether")).toFixed(2));
        setUserAutoPoolPayReceived(users.autoPoolPayReceived);

        if (users.autopoolPayReciever !== "0x0000000000000000000000000000000000000000") {
          let userReceiver = await NEW_CBC_ROI.methods.users(users.autopoolPayReciever).call();
          setUserAutopoolPayReciever(userReceiver.id);
        }
        
        setUserLevelIncomeReceived(users.levelIncomeReceived);
      } catch (err) {
        console.error("Loading error:", err);
      }
    }
    load();
  }, [web3]);

  // Fix: Added dependency array to prevent infinite loop
  useEffect(() => {
    const parsedUrl = new URL(window.location.href);
    const id = parsedUrl.searchParams.get("id");
    if (id) {
      setReferrerId(id);
    }
  }, []);

  async function epochToDate(epochTime) {
    if (!epochTime || Number(epochTime) <= 0) return "00/00/0000";
    const date = new Date(epochTime * 1000);
    return `${date.getDate()}/${date.getMonth() + 1}/${date.getFullYear()}`;
  }

  const handleChange = (event) => {
    setReferrerId(event.target.value);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      let amount = web3.utils.toWei(registration_Free, "ether");
      let ICU_ = new web3.eth.Contract(ICU.ABI, ICU.address);
      let USDTTest = new web3.eth.Contract(USDT.ABI, USDT.address);

      let isAllowance = await USDTTest.methods.allowance(account, ICU.address).call();
      
      if (BigInt(isAllowance) < BigInt(amount)) {
        setLoading(true);
        await USDTTest.methods.approve(ICU.address, amount).send({ from: account });
        setLoading(false);
      }

      let reg_user = await ICU_.methods.Registration(referrerId, amount).send({ from: account, value: 0 });
      
      if (reg_user.status) {
        alert("Registered Success");
        window.location.reload();
      } else {
        alert("Registered Failed!");
      }
    } catch (e) {
      setLoading(false);
      console.error("Registration error:", e);
      alert("Error occurred during registration.");
    }
  };

  const generateReferralLink = (id) => `${window.location.origin}?id=${id}`;

  const handleCopied = (e) => {
    e.preventDefault();
    const link = generateReferralLink(userId || currUserID);
    navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="home-container">
      <div className="col-sm-12 grid-margin">
        <div className="card">
          <div className="card-body-v1 text-center">
            <h5 className="mb-0 address-text">Account Address</h5>
            <h4 className="mb-0 golden-text text-right">
              {account ? account : "0x0000000000000000000000000000000000000000"}
            </h4>
          </div>
        </div>
      </div>

      <div className="row">
        {/* Stats Cards */}
        {[
          { label: "Registration Fee", value: `${registration_Free || 0} USDT` },
          { label: "Direct Income", value: `${registration_Free ? registration_Free / 10 : 0} USDT` },
          { label: "Current User ID", value: currUserID || 0 },
          { label: "Get Next Reward", value: `${getNextReward || 0} USDT` },
          { label: "Level Income", value: `${level_income || 0} USDT` },
          { label: "Token Price", value: `${tokenPrice || 0} USDT` },
          { label: "Token Reward", value: `${tokenReward || 0} USDT` },
          { label: "User ID", value: userId || 0 },
          { label: "User Referrer ID", value: userReferrerID || 0 },
          { label: "Referred Users", value: userReferredUsers || 0 },
          { label: "User Income", value: `${userIncome || 0} USDT` },
          { label: "Auto Pool Received", value: userAutoPoolPayReceived || 0 },
          { label: "Autopool Receiver ID", value: userAutopoolPayReciever || 0 },
          { label: "Level Income Received", value: userLevelIncomeReceived || 0 }
        ].map((item, index) => (
          <div key={index} className="col-lg-4 col-md-6 col-sm-12 grid-margin">
            <div className="card">
              <div className="card-body">
                <h5>{item.label}</h5>
                <h4 className="mb-0 golden-text">{item.value}</h4>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="row">
        {!isExist ? (
          <div className="col-sm-12 col-md-6 col-lg-6 grid-margin mx-auto">
            <div className="card-reg">
              <div className="card-body-reg">
                <h5>Registration</h5>
                <form onSubmit={handleSubmit}>
                  <input
                    className="form-control mt-2"
                    type="number"
                    required
                    placeholder="Referral ID"
                    value={referrerId}
                    onChange={handleChange}
                  />
                  {loading && <div className="loader-overlay">Approving Transaction...</div>}
                  <button className="btn mt-3 submitbtn_" type="submit" disabled={loading}>
                    Register Now
                  </button>
                </form>
              </div>
            </div>
          </div>
        ) : (
          <div className="col-sm-12 col-md-6 col-lg-6 grid-margin mx-auto">
            <div className="card-reg">
              <div className="card-body-reg">
                <h5 className="text-center">Your Referral Link</h5>
                <div className="form-group">
                  <input
                    className="form-control mt-2"
                    type="text"
                    value={generateReferralLink(userId)}
                    readOnly
                  />
                  <button className="btn mt-3 submitbtn_" onClick={handleCopied}>
                    {copied ? "Copied!" : "Copy Link"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
};

export default Dashboard;
