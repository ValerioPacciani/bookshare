//Pagina per la modifica e la visione delle loan accettate/In pending

import { useEffect, useState } from "react";
import axiosClient from "../api/axiosConfig";
import LoanCard from "../components/LoanCard";
import Navbar from "../components/Navbar";

const Pending = () => {
  const [sentLoans, setSentLoans] = useState([]);
  const [recievedLoans, setRecievedLoans] = useState([]);

  const fetchLoansDataRecieved = async () => {
    try {
      const loanResp = await axiosClient.get("api/loans/recevied");
      console.log("Recieved", loanResp.data);
      const dRec = loanResp.data.filter((loan) => loan.status !== "pending");

      setRecievedLoans(dRec);
    } catch (e) {
      console.log(e.message);
    }
  };

  const fetchLoansDataSend = async () => {  
    try {
      const loanResp = await axiosClient.get("api/loans/");
      console.log(loanResp.data);
      //setSentLoans(loanResp.data)

      const dSent = loanResp.data.filter((loan) => loan.status !== "pending");

      setSentLoans(dSent);
      console.log("filtered", dSent);
    } catch (e) {
      console.log(e.message);
    }
  };

  useEffect(() => {
    fetchLoansDataSend();
    fetchLoansDataRecieved();
  }, []);
  return (
    <div className="min-h-screen">
      <Navbar></Navbar>
      <div className="grid grid-cols-2 min-h-screen">
        <div className=" flex flex-row border-r-4 min-h-screen flex-wrap border-black">
          {sentLoans?.map((loan, index) => (
            <LoanCard
              Sender={loan?.senderId}
              Reciever={loan?.ownerId}
              Shipping={loan?.decided_shipping_method}
              Book={loan.bookId?.title}
            ></LoanCard>
          ))}
        </div>
      

      
        <div className=" flex flex-row border-l-4 min-h-screen flex-wrap border-black">
          {recievedLoans?.map((loan, index) => (
            <LoanCard
              Sender={loan?.senderId}
              Reciever={loan?.ownerId}
              Shipping={loan?.decided_shipping_method}
              Book={loan.bookId?.title}
            ></LoanCard>
          ))}
        
      </div>
    </div>
    </div>
  );
};

export default Pending;
