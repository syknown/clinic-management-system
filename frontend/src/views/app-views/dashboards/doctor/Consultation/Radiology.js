import React, { useState } from "react";
import { Input, Col, Button, Form, message, Modal } from "antd";
import { LoadingOutlined } from "@ant-design/icons";
import moment from "moment";
const base_apiUrl = process.env.REACT_APP_BASE_URL;

const { TextArea } = Input;

const RadilogyRequest = (data) => {
  const appointment_id = data.appointment_id;

  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [requestData, setRequestData] = useState(null);
  const [patientData, setPatientData] = useState(null); // New state for patient data

  const showModal = (responseData) => {
    setModalVisible(true);
    setRequestData(responseData.request); // Set the request data from the API
    setPatientData(responseData.patient); // Set the patient data from the API
  };

  const hideModal = () => {
    setModalVisible(false);
  };

  const sendRequest = async (event) => {
    event.preventDefault(); // Prevent default form submission behavior
    setLoading(true);
    try {
      const values = await form.validateFields();
      const formData = { ...values, appointment_id };
      const apiUrl = `${base_apiUrl}/radiology`;
      const requestOptions = {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      };

      const response = await fetch(apiUrl, requestOptions);

      if (response.ok) {
        const data = await response.json();
        message.success(data.message);
        form.resetFields();
        // console.log('radiology data', data);
        setLoading(false);
        showModal(data); // Pass the full data received from the API
      } else {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
    } catch (error) {
      console.error("Error:", error);
      message.error("Failed to submit the form. Please try again.");
    }
  };
  console.log("request data", requestData);

  const printDocument = () => {
    const printableContent = document.querySelector(
      ".printable-content-radiology"
    );
    loading && message.loading("Printing...");
    const printWindow = window.open("", "_blank");
    printWindow.document.open();
    printWindow.document.write("<html><head><title>Print</title></head><body>");
    printWindow.document.write(printableContent.innerHTML);
    printWindow.document.write("</body></html>");
    printWindow.document.close();
    printWindow.print();
  };

  return (
    <Form form={form} layout="vertical" onFinish={sendRequest}>
      <Col xs={24} sm={24} md={24}>
        <hr />
        <Col xs={24} sm={24} md={24}>
          <Form.Item
            label="Test Description"
            name={"radiology_test"}
            rules={[
              {
                required: true,
                message: "Describe the test to be done",
              },
            ]}
          >
            <TextArea rows={6} placeholder="Instructions to radiologist" />
          </Form.Item>
        </Col>
        <Button type="primary" onClick={sendRequest} icon={<LoadingOutlined />}>
          Save Request and Print
        </Button>
      </Col>

      <Modal
        title="External Requests Summary"
        visible={modalVisible}
        onCancel={hideModal}
        footer={[
          <Button key="close" onClick={hideModal}>
            Close
          </Button>,
          <Button key="print" type="primary" onClick={printDocument}>
            Print
          </Button>,
        ]}
      >
        {/* Pass both requestData and patientData to DocumentTemplate */}
        <DocumentTemplate requestData={requestData} patientData={patientData} />
      </Modal>
    </Form>
  );
};

// Component to display the document template
const DocumentTemplate = ({ requestData, patientData }) => {
  const formatDate = (dateString) => {
    const options = {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false, // Use 24-hour format
    };
    const date = new Date(dateString);
    return date.toLocaleString("en-GB", options);
  };

  return (
    <div className="printable-content-radiology">
      <div className="d-md-flex justify-content-md-between">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          {/* Logo and Address */}
          <div style={{ width: "50%" }}>
            <img src="/img/logo.png" alt="" />
          </div>
          {/* Receipt Details */}
          <div style={{ width: "50%", textAlign: "right" }}>
            <p>
              <strong>Mahapatra Medi-Care Limited</strong>
              <br />
              6th Floor; B Wing, Doctor's Park
              <br />
              3rd Parklands Avenue
              <br />
              P.O Box: 38158 -00628
              <br />
              Nairobi, Kenya
              <br />
              <abbr title="Phone">Phone:</abbr> (254)743349929
            </p>
          </div>
        </div>
        <div className="mt-3 text-right">
          <h3 className="mb-1 font-weight-semibold">
            Document: {requestData?.request_id}
          </h3>
          <p>Patient ID: {patientData?.patient_id}</p>
          <hr />
          <div style={{ display: "flex" }}>
            <div style={{ flex: 1 }}>
              <p>
                Name: {patientData.firstName} {patientData.lastName}
              </p>
              <p>Date: {formatDate(requestData?.createdAt)}</p>
            </div>
            <div style={{ flex: 1, textAlign: "left" }}>
              <p>Phone: {patientData.contactNumber}</p>
              <p>
                {
                  // Conditionally display Email if it exists, otherwise show "Not Specified"
                  patientData.emailAddress
                    ? `Email: ${patientData.emailAddress}`
                    : ""
                }
              </p>
            </div>
            <p>
              {/* Conditionally display Age if it exists, otherwise show DOB or "Not Specified" */}
              {console.log("patientData", patientData)}

              {patientData?.age
                ? `Patient Age: ${patientData.age}`
                : patientData?.dob
                ? `DOB: ${moment(patientData.dob).format("Do MMMM YYYY")}`
                : "DOB or Age Not Specified"}

              {patientData?.gender ? `, Gender: ${patientData.gender}` : ""}
            </p>
          </div>

          <hr />
        </div>
      </div>
      <strong>Test Details:</strong>
      <br />
      {requestData?.description}
      <hr></hr>
      <div className="mt-3 text-right">
        {/* Signature */}
        <img src="/img/signature.png" alt="Doctors Signature" />
        <p>Consultant Physician</p>
      </div>
    </div>
  );
};

export default RadilogyRequest;
