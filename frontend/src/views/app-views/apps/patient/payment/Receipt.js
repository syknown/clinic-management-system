import React, { useState, useEffect } from "react";
import { PrinterOutlined } from "@ant-design/icons";
import { Card, Button } from "antd";

const base_apiUrl = process.env.REACT_APP_BASE_URL;

const Invoice = (props) => {
  const receipt = props.paymentId;
  const [invoiceData, setInvoiceData] = useState(null);
  const [appoinmentId, setAppoinmentId] = useState(null);
  const [labRecords, setLabRecords] = useState(null);

  useEffect(() => {
    const fetchInvoiceData = async () => {
      try {
        const response = await fetch(`${base_apiUrl}/getPayment/${receipt}`);
        const responseData = await response.json();
        //console.log(responseData);
        if (response.ok) {
          setInvoiceData(responseData.payment);
          setAppoinmentId(responseData.appointment);
        } else {
          console.error("Error fetching invoice data:", responseData.message);
        }
      } catch (error) {
        console.error("Error fetching invoice data:", error);
      }
    };
    const fetchLabRecords = async () => {
      try {
        const response = await fetch(
          `${base_apiUrl}/getLabResults/${appoinmentId}`
        );
        const data = await response.json();
        setLabRecords(data);

        //console.log(data);
      } catch (error) {
        //console.log("Error:", error);
      }
    };

    if (receipt) {
      fetchInvoiceData();
      fetchLabRecords();
    }
  }, [receipt, appoinmentId]);

  const formatDate = (dateString) => {
    const options = {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    };
    const date = new Date(dateString);
    return date.toLocaleString("en-GB", options);
  };

  const printDiv = () => {
    const printableContent = document.querySelector(".printable-content");
    if (printableContent) {
      const printWindow = window.open("", "_blank");
      printWindow.document.open();
      printWindow.document.write(
        "<html><head><title>Print</title></head><body>"
      );
      printWindow.document.write(printableContent.innerHTML);
      printWindow.document.write("</body></html>");
      printWindow.document.close();
      printWindow.print();
    } else {
      console.error("Printable content not found");
    }
  };

  const getConsultationType = (paymentType, labRecords) => {
    if (
      paymentType === "Lab" &&
      labRecords &&
      labRecords.labResults &&
      labRecords.labResults.length > 0
    ) {
      return labRecords.labResults[0].labRequest.testType;
    }
    if (paymentType === "First Time") {
      return "Consultation";
    }
    return "Follow up with 7 days";
  };

  return (
    <div className="container">
      <Card>
        {invoiceData && (
          <div className="printable-content">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div style={{ width: "50%" }}>
                <img src="/img/logo.png" alt="Logo" />
              </div>
              <div style={{ width: "50%", textAlign: "right" }}>
                <p>
                  <span className="font-weight-semibold text-dark font-size-md">
                    <strong>Mahapatra Medi-Care Limited</strong>
                  </span>
                  <br />
                  <span>6th Floor; B Wing, Doctor's Park</span>
                  <br />
                  <span>3rd Parklands Avenue</span>
                  <br />
                  <span>P.O Box: 38158 -00628</span>
                  <br />
                  <span>Nairobi, Kenya</span>
                  <br />
                  <abbr className="text-dark" title="Phone">
                    Phone:
                  </abbr>
                  <span> (254)743349929</span>
                </p>
              </div>
            </div>
            <div className="mt-3">
              <address>
                <h2 className="mb-1 font-weight-semibold">
                  Receipt: {invoiceData.receipt_id}
                </h2>
                <p>{formatDate(invoiceData.timeOfPayment)}</p>
                <address>
                  <p>
                    <span className="font-weight-semibold text-dark font-size-md"></span>
                    <span>
                      {invoiceData.appointment.patient.firstName}{" "}
                      {invoiceData.appointment.patient.lastName}
                    </span>{" "}
                    <br />
                  </p>
                </address>
              </address>
              <hr />
              <p>
                Received with thanks Ksh. {invoiceData.amount}/- only from
                <strong>
                  {" "}
                  <span>
                    {invoiceData.appointment.patient.firstName}{" "}
                    {invoiceData.appointment.patient.lastName}
                  </span>{" "}
                </strong>
                on
                <strong>
                  {" "}
                  {formatDate(invoiceData.timeOfPayment)}
                </strong> for{" "}
                <strong>
                  {getConsultationType(invoiceData.paymentType, labRecords)}
                </strong>
                <br />
                <hr />
                <br /> Method of payment:{" "}
                <strong> {invoiceData.paymentMethod} </strong>
              </p>

              <hr />
              <p>
                <strong>Received by: </strong>
                <span>
                  {invoiceData.receivedBy.profile.firstName}{" "}
                  {invoiceData.receivedBy.profile.lastName}
                </span>
              </p>
            </div>
          </div>
        )}

        <div className="d-print-none">
          <Button type="primary" onClick={printDiv}>
            <PrinterOutlined />
            <span className="ml-1">Print</span>
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default Invoice;
