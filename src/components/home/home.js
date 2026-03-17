import React, { useEffect, useState } from "react";
import { Buffer } from "buffer";
import Web3 from "web3";
import { ICU, USDT } from "../../utils/web3.js";
import Footer from "../Footer.js";
// Removed unused logo imports

const Dashboard = () => {
  window.Buffer = Buffer;

  const web3 = new Web3(Web3.givenProvider || "http://localhost:7545");

  const [account, setAccount] = useState();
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
  const [userMissedPoolPayment, setUserMissedPoolPayment] = useState();
  const [userAutopoolPayReciever, setUserAutopoolPayReciever] = useState();
  const [userLevelIncomeReceived, setUserLevelIncomeReceived] = useState();
  const [userIncomeMissed, setUserIncomeMissed] = useState();
  const [copied, setCopied] = useState(false);
  const [isExist, setIsExist] = useState();
  const [rewardWin, setRewardWin] = useState();
  const [regTime, setRegTime] = useState();

  const [referrerId, setReferrerId] = useState();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function load() {
      const accounts = await web3.eth.requestAccounts();
      if (!accounts) {
        alert("please install metamask");
      }

      setAccount(accounts[0]);
      let NEW_CBC_ROI = new web3.eth.Contract(ICU.ABI, ICU.address);
      let RegistrationFee = await NEW_CBC_ROI.methods.REGESTRATION_FESS().call();

      const convert_regfee = Number(web3.utils.fromWei(RegistrationFee, "ether")).toFixed(2);
      setRegistrationFee(convert_regfee);
      let currUserId = await NEW_CBC_ROI.methods.currUserID().call();

      setCurrUserID(currUserId);
      let nextRewared = await NEW_CBC_ROI.methods.getNextReward().call();

      setGetNextReward(Number(web3.utils.fromWei(nextRewared, "ether")).toFixed(2));

      let levelIncome = await NEW_CBC_ROI.methods.level_income().call();
      setLevel_income(Number(web3.utils.fromWei(levelIncome, "ether")).toFixed(2));

      let tokenPriceIs = await NEW_CBC_ROI.methods.tokenPrice().call();
      setTokenPrice(Number(web3.utils.fromWei(tokenPriceIs, "ether")).toFixed(2));

      let winRewards = await NEW_CBC_ROI.methods.rewardWin(accounts[0]).call();
      setRewardWin(Number(web3.utils.fromWei(winRewards, "ether")).toFixed(2));

      let registTime = await NEW_CBC_ROI.methods.regTime(accounts[0]).call();
      setRegTime(await epochToDate(registTime));

      let tokenRewardIs = await NEW_CBC_ROI.methods.tokenReward().call();
      setTokenReward(Number(web3.utils.fromWei(tokenRewardIs, "ether")).toFixed(2));

      let users = await NEW_CBC_ROI.methods.users(accounts[0]).call();
      setIsExist(users.isExist);
      setUserId(users.id);
      setUserReferrerID(users.referrerID);
      setUserReferredUsers(users.referredUsers);
      setUserIncome(Number(web3.utils.fromWei(users.income, "ether")).toFixed(2));
      setUserAutoPoolPayReceived(users.autoPoolPayReceived);
      setUserMissedPoolPayment(users.missedPoolPayment);
      
      let userReceiver = await NEW_CBC_ROI.methods.users(users.autopoolPayReciever).call();
      setUserAutopoolPayReciever(userReceiver.id);
      setUserLevelIncomeReceived(users.levelIncomeReceived);
      setUserIncomeMissed(users.incomeMissed);
    }

    load();
  }, []);

  useEffect(() => {
    const parsedUrl = new URL(window.location.href);
    const id = parsedUrl.searchParams.get("id");
    if (id !== undefined) {
      setReferrerId(id);
    }
  }, []);

  async function epochToDate(epochTime) {
    if (epochTime === undefined || Number(epochTime) <= 0) {
      return "00/00/0000";
    }
    const milliseconds = epochTime * 1000;
    const date = new Date(milliseconds);
    return `${date.getDate()}/${date.getMonth() + 1}/${date.getFullYear()}`;
  }

  const handleChange = (event) => {
    setReferrerId(event.target.value);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      let id = referrerId;
      let amount = web3.utils.toWei(registration_Free, "ether");
      let ICU_ = new web3.eth.Contract(ICU.ABI, ICU.address);
      let USDTTest = new web3.eth.Contract(USDT.ABI, USDT.address);
      
      let isAllowance = await USDTTest.methods.allowance(account, ICU.address).call({ gas: 200000 });
      let reg_user;
      
      if (isAllowance < amount) {
        setLoading(true);
        await USDTTest.methods.approve(ICU.address, amount).send({ from: account });
        setLoading(false);
        reg_user = await ICU_.methods.Registration(id, amount).send({ from: account, value: 0 });
      } else {
        reg_user = await ICU_.methods.Registration(id, amount).send({ from: account, value: 0 });
      }

      if (reg_user.status) {
        alert("Registered Success");
      } else {
        alert("Registered Failed !!!!");
      }
    } catch (e) {
      setLoading(false);
      console.log("Error is :", e);
    }
  };

  // Removed handleSubmitUnfreez function

  const generateReferralLink = (id) => `http://localhost:3000?id=${id}`;

  const copyToClipboard = (text) => {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand("copy");
    document.body.removeChild(textarea);
  };

  const handleCopied = (e) => {
    e.preventDefault();
    const referralLink = generateReferralLink(currUserID);
    copyToClipboard(referralLink);
    setCopied(true);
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
          { label: "User Referred Users", value: userReferredUsers || 0 },
          { label: "User Income", value: `${userIncome || 0} USDT` },
          { label: "User Auto Pool Pay Received", value: userAutoPoolPayReceived || 0 },
          { label: "User Missed Pool Payment", value: userMissedPoolPayment || 0 },
          { label: "User Autopool Pay Reciever", value: userAutopoolPayReciever || 0 },
          { label: "User Level Income Received", value: userLevelIncomeReceived || 0 },
          { label: "Reward Win", value: rewardWin || 0 },
          { label: "Reg Time", value: regTime || 0 },
          { label: "User Income Missed", value: userIncomeMissed || 0 }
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

        <div className="col-sm-12 grid-margin">
          <div className="card">
            <div className="card-body text-center">Write Functionality Is Below</div>
          </div>
        </div>

        <div className="row">
          {!isExist ? (
            <div className="col-sm-12 col-md-6 col-lg-6 grid-margin mx-auto">
              <div className="card-reg">
                <div className="card-body-reg">
                  <h5>Registration</h5>
                  <form className="forms-sample" onSubmit={handleSubmit}>
                    <div className="form-group w-100">
                      <input
                        className="form-control mt-2"
                        type="number"
                        required
                        onChange={handleChange}
                        value={referrerId || ""}
                        placeholder="Referral ID"
                      />
                      {loading && <div className="loader-overlay">Transaction is Approving</div>}
                      <input
                        className="btn mt-3 submitbtn_"
                        type="submit"
                        disabled={loading}
                        value="Registration"
                      />
                    </div>
                  </form>
                </div>
              </div>
            </div>
          ) : (
            <div className="col-sm-12 col-md-6 col-lg-6 grid-margin mx-auto">
              <div className="card-reg">
                <div className="card-body-reg">
                  <h5 className="text-center">Copy Referral Link</h5>
                  <form className="forms-sample" onSubmit={handleCopied}>
                    <div className="form-group w-100">
                      <input
                        className="form-control mt-2"
                        type="text"
                        value={generateReferralLink(currUserID)}
                        readOnly
                      />
                      <button className="btn mt-3 submitbtn_" type="submit">
                        {copied ? "Copied!" : "Copy"}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          )}
          {/* Unfreez Token Card block was removed from here */}
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Dashboard;
