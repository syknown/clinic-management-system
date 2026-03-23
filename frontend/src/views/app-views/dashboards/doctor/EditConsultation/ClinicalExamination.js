import React, { useState, useEffect } from "react";
import { Input, Row, Col, Card, Form, Radio, message, Popover } from "antd";
import NurseReading from "./NursesReadings";
import { Button, Upload } from "antd";
import { UploadOutlined } from "@ant-design/icons";
import LabResults from "../Consultation/LabResults";
import LabRequest from "../Consultation/Lab";
import RadilogyRequest from "../Consultation/Radiology";

const { TextArea } = Input;
const base_apiUrl = process.env.REACT_APP_BASE_URL;

const ClinicalExamination = (data) => {
  const appointment_id = data.appointment_id;

  const initialValues = data.initialValues?.appointmentDetails?.observations; // Add optional chaining here
  const [appointmentRecords, setAppointmentRecords] = useState(null);
  const [labRequestNeeded, setLabRequestNeeded] = useState(false);
  const [showLabRequestForm, setShowLabRequestForm] = useState(false);
  const [showRadioRequestForm, setShowRadioRequestForm] = useState(false);
  const [userData, setUserData] = useState(null);
  const [form] = Form.useForm();
  // Handle lab request change
  const sendRequest = async () => {
    const setSubmitLoading = (loading) => {};
    try {
      const values = await form.validateFields();
      const user_id = localStorage.getItem("user_id");
      const formData = { ...values, appointment_id, user_id };
      const apiUrl = `${base_apiUrl}/addLabRequest`;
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
        setSubmitLoading(false);
        message.success(data.message);
        form.resetFields();

        setShowLabRequestForm(true);
        setLabRequestNeeded(false);
      } else {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
    } catch (error) {
      // Handle errors
      console.error("Error:", error);
      setSubmitLoading(false);
      message.error("Failed to submit the form. Please try again.");
    }
  };
  const handleLabRequestChange = (value) => {
    setLabRequestNeeded(value === true);
  };
  const handleRadioRequestChange = (value) => {
    setShowRadioRequestForm(value === true);
  };
  useEffect(() => {
    const fetchAppointmentData = async () => {
      try {
        const response = await fetch(
          `${base_apiUrl}/appointment/${appointment_id}`
        );
        const data = await response.json();
        setAppointmentRecords(data.appointment);
        const userData = JSON.parse(localStorage.getItem("userDetails"));
        setUserData(userData);
      } catch (error) {
        console.error("Error:", error);
      }
    };
    fetchAppointmentData();
  }, [appointment_id]);
  //console.log("appointmentRecords", appointmentRecords);
  const props = {
    name: "file",
    action: `${base_apiUrl}/fileupload/`,
    headers: {
      authorization: "authorization-text",
    },
    data: {
      appointmentId: appointment_id,
      patientId: appointmentRecords?.patient?._id,
      userId: userData?.id,
    },
    onChange(info) {
      if (info.file.status !== "uploading") {
        //console.log(info.file, info.fileList);
      }
      if (info.file.status === "done") {
        message.success(`${info.file.name} file uploaded successfully`);
      } else if (info.file.status === "error") {
        //console.log(info.file);
        message.error(`${info.file.name} file upload failed.`);
      }
    },
  };
  const content = (
    <div>
      <p>Click to Upload PDF documents only</p>
    </div>
  );

  return (
    <Row gutter={16}>
      <Col xs={24} sm={24} md={14}>
        <Card title="Patient Details">
          {appointmentRecords?.patient ? (
            <>
              <p>
                <strong>Appointment ID:</strong>{" "}
                {`${appointmentRecords.appointment_id}`}
              </p>
              <p>
                <strong>Patient Name:</strong>{" "}
                {`${appointmentRecords.patient.firstName} ${appointmentRecords.patient.lastName}`}
              </p>
              <p>
                <strong>Patient ID:</strong>{" "}
                {appointmentRecords.patient.patient_id}
              </p>
              <p>
                <strong>Patient Age:</strong>{" "}
                {appointmentRecords.patient.age
                  ? appointmentRecords.patient.age
                  : "NA"}
              </p>
            </>
          ) : (
            <p>No patient details available</p>
          )}
        </Card>
        <Card title="Patient History">
          <Row gutter={16}>
            <Col xs={24} sm={24} md={24}>
              <Form.Item
                label="Chief Complaints"
                name={["history", "chief_complaints"]}
                initialValue={initialValues?.history?.chief_complaints}
              >
                <TextArea
                  rows={6}
                  placeholder="Type to Edit Chief Complaints"
                  type="text"
                />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col xs={24} sm={24} md={24}>
              <Form.Item
                label="History of Present Illness"
                name={["history", "present_illness"]}
                initialValue={initialValues?.history?.present_illness}
              >
                <TextArea
                  rows={6}
                  placeholder="Type to edit History of present illness"
                  type="text"
                />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col xs={24} sm={24} md={24}>
              <Form.Item
                label="History of Past Illness"
                name={["history", "past_illness"]}
                initialValue={initialValues?.history?.past_illness}
              >
                <TextArea
                  rows={6}
                  placeholder="Type to edit History of past illness"
                  type="text"
                />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col xs={24} sm={24} md={24}>
              <Form.Item
                label="Family History"
                name={["history", "family_history"]}
                initialValue={initialValues?.history?.family_history}
              >
                <TextArea
                  rows={6}
                  placeholder="Type to edit Family History"
                  type="text"
                />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col xs={24} sm={24} md={24}>
              <Form.Item
                label="Personal History"
                name={["history", "personal_history"]}
                initialValue={initialValues?.history?.personal_history}
              >
                <TextArea
                  rows={6}
                  placeholder="Type to Personal History"
                  type="text"
                />
              </Form.Item>
            </Col>
          </Row>
        </Card>
        <Card title="Clinical Examination">
          <Row gutter={16}>
            <Col xs={24} sm={24} md={24}>
              <Form.Item
                label="Examination"
                name={["examination", "clinical_examination"]}
                initialValue={initialValues?.examination?.clinical_examination}
              >
                <TextArea rows={6} placeholder="Examination" type="text" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col xs={24} sm={24} md={24}>
              <Form.Item
                label="General Examination"
                name={["examination", "general_examination"]}
                initialValue={initialValues?.examination?.general_examination}
              >
                <TextArea
                  rows={6}
                  placeholder="General Examination"
                  type="text"
                />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col xs={24} sm={24} md={24}>
              <Form.Item
                label="Systemic Examination"
                name={["examination", "systemic_examination"]}
                initialValue={initialValues?.examination?.systemic_examination}
              >
                <TextArea
                  rows={6}
                  placeholder="Systemic Examination"
                  type="text"
                />
              </Form.Item>
            </Col>
          </Row>
        </Card>
      </Col>
      <Col xs={24} sm={24} md={8}>
        {/* Card for Lab Request */}
        <Card className="align-items-center" title="Internal Investigation">
          <Radio.Group onChange={(e) => handleLabRequestChange(e.target.value)}>
            <Radio value={true}>Yes</Radio>
            <Radio value={false}>No</Radio>
          </Radio.Group>
          {/* Conditionally render LabResults or LabRequest based on state */}
          {showLabRequestForm ? (
            <LabResults appointment_id={appointment_id} />
          ) : (
            labRequestNeeded && (
              <LabRequest
                sendRequest={sendRequest}
                form={form}
                setShowLabRequestForm={setShowLabRequestForm}
              />
            )
          )}
        </Card>
        <Card className="align-items-center" title="External Investigation">
          <Radio.Group
            onChange={(e) => handleRadioRequestChange(e.target.value)}
          >
            <Radio value={true}>Yes</Radio>
            <Radio value={false}>No</Radio>
          </Radio.Group>
          {/* Conditionally render Radiology Request  based on state */}
          {showRadioRequestForm ? (
            <RadilogyRequest appointment_id={appointment_id} />
          ) : null}
        </Card>
        <Card title="Document Upload">
          <Col xs={24} sm={24} md={17}>
            <Popover content={content} title="Document Upload">
              <Upload {...props}>
                <Button icon={<UploadOutlined />}>Click to Upload</Button>
              </Upload>
            </Popover>
          </Col>
        </Card>
        <Card title="Triage Results">
          <NurseReading appointment_id={appointment_id} />
        </Card>
      </Col>
    </Row>
  );
};

export default ClinicalExamination;
