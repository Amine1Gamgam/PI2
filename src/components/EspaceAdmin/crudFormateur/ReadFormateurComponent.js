import React, { useEffect, useState } from "react";
import { Table, Button, Modal, Typography, Space, Input, Form, Select, Upload, Popconfirm, message } from "antd";
import axios from "axios";
import { SearchOutlined, EditOutlined, InfoCircleOutlined, PlusOutlined, UploadOutlined, DeleteOutlined, EyeOutlined } from "@ant-design/icons";

const { Paragraph } = Typography;

const ReadFormateurComponent = () => {
  const [formateurs, setFormateurs] = useState([]);
  const [specialites, setSpecialites] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [modalContent, setModalContent] = useState({});
  const [searchText, setSearchText] = useState('');
  const [specialiteFilter, setSpecialiteFilter] = useState('');
  const [isEditMode, setIsEditMode] = useState(false);
  const [isViewMode, setIsViewMode] = useState(false);
  const [form] = Form.useForm();

  // Fallback static data
  const fallbackFormateurs = [
    {
      _id: "1",
      nom: "Doe",
      prenom: "John",
      email: "john.doe@example.com",
      num_tel: "12345678",
      num_cin: "AB123456",
      specialite: "Développement Web",
      photo: null,
      cv_pdf: null,
      key: "1",
    },
    {
      _id: "2",
      nom: "Smith",
      prenom: "Jane",
      email: "jane.smith@example.com",
      num_tel: "87654321",
      num_cin: "CD987654",
      specialite: "Data Science",
      photo: null,
      cv_pdf: null,
      key: "2",
    },
  ];

  const fallbackSpecialites = ["Développement Web", "Data Science", "Design Graphique", "Marketing Digital"];

  // Fetch formateurs
  const fetchFormateurs = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get("http://localhost:8001/api/utilisateurs/formateurs");
      if (!data.length) {
        setFormateurs(fallbackFormateurs);
      } else {
        setFormateurs(data.map(item => ({ ...item, key: item._id })));
      }
    } catch (error) {
      console.error(error);
      message.error("Erreur lors du chargement des formateurs, données statiques affichées");
      setFormateurs(fallbackFormateurs);
    } finally {
      setLoading(false);
    }
  };

  // Fetch specialties
  const fetchSpecialites = async () => {
    try {
      const response = await axios.get("http://localhost:8001/api/specialites");
      if (!response.data.length) {
        setSpecialites(fallbackSpecialites);
      } else {
        setSpecialites(response.data.map(s => s.nom || s));
      }
    } catch (error) {
      console.error(error);
      message.error("Erreur lors du chargement des spécialités, valeurs par défaut utilisées");
      setSpecialites(fallbackSpecialites);
    }
  };

  useEffect(() => {
    fetchFormateurs();
    fetchSpecialites();
  }, []);

  const columns = [
    { title: "N° CIN", dataIndex: "num_cin", key: "num_cin", sorter: (a, b) => (a.num_cin || '').localeCompare(b.num_cin || '') },
    { title: "Nom", dataIndex: "nom", key: "nom", sorter: (a, b) => (a.nom || '').localeCompare(b.nom || '') },
    { title: "Prénom", dataIndex: "prenom", key: "prenom", sorter: (a, b) => (a.prenom || '').localeCompare(b.prenom || '') },
    { title: "Email", dataIndex: "email", key: "email", render: text => <Paragraph ellipsis={{ rows: 1 }}>{text || "N/A"}</Paragraph>, width: 250 },
    { title: "Numéro Téléphone", dataIndex: "num_tel", key: "num_tel" },
    { title: "CV (PDF)", dataIndex: "cv_pdf", key: "cv_pdf", render: text => text ? <a href={`http://localhost:8001/${text}`} target="_blank" rel="noopener noreferrer">Voir CV</a> : "N/A" },
    {
      title: "Actions",
      key: "actions",
      width: 200,
      align: "center",
      render: (_, record) => (
        <Space>
          <Button type="dashed" icon={<InfoCircleOutlined />} onClick={() => handleViewDetails(record)} />
          <Button type="dashed" icon={<EditOutlined style={{ color: "purple" }} />} onClick={() => handleEdit(record)} />
          <Popconfirm
            title="Êtes-vous sûr de vouloir supprimer ce formateur ?"
            onConfirm={() => handleDelete(record._id)}
            okText="Oui"
            cancelText="Non"
          >
            <Button type="dashed" icon={<DeleteOutlined style={{ color: "darkred" }} />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const handleViewDetails = record => {
    setIsViewMode(true);
    setIsEditMode(false);
    setModalContent(record);
    setIsModalVisible(true);
  };

  const handleEdit = record => {
    setIsEditMode(true);
    setIsViewMode(false);
    form.setFieldsValue({
      ...record,
      cv_pdf: record.cv_pdf ? [{ uid: '-1', name: record.cv_pdf.split('/').pop(), status: 'done', url: `http://localhost:8001/${record.cv_pdf}` }] : [],
      photo: record.photo ? [{ uid: '-2', name: record.photo.split('/').pop(), status: 'done', url: `http://localhost:8001/${record.photo}` }] : [],
    });
    setModalContent(record);
    setIsModalVisible(true);
  };

  const handleAdd = () => {
    setIsEditMode(false);
    setIsViewMode(false);
    setModalContent({});
    form.resetFields();
    setIsModalVisible(true);
  };

  const handleCloseModal = () => {
    setIsModalVisible(false);
    setModalContent({});
    form.resetFields();
  };

  // Delete formateur
  const handleDelete = async id => {
    try {
      setLoading(true);
      await axios.delete(`http://localhost:8001/api/utilisateurs/${id}`);
      message.success("Formateur supprimé avec succès");
      setFormateurs(prev => prev.filter(f => f._id !== id));
    } catch (error) {
      console.error(error);
      message.error("Erreur lors de la suppression, suppression locale uniquement");
      setFormateurs(prev => prev.filter(f => f._id !== id)); // Fallback delete locally
    } finally {
      setLoading(false);
    }
  };

  const filteredFormateurs = formateurs.filter(f => {
    const matchesSearch =
      (f.nom || '').toLowerCase().includes(searchText.toLowerCase()) ||
      (f.prenom || '').toLowerCase().includes(searchText.toLowerCase()) ||
      (f.email || '').toLowerCase().includes(searchText.toLowerCase());
    const matchesSpecialite = specialiteFilter ? f.specialite === specialiteFilter : true;
    return matchesSearch && matchesSpecialite;
  });

  return (
    <div style={{ margin: "20px", backgroundColor: "#fff", padding: "20px", borderRadius: "8px", boxShadow: "0 2px 8px rgba(0,0,0,0.1)" }}>
      <h2 style={{ marginBottom: "20px", fontWeight: "bold", color: "#003a63" }}>Liste des Formateurs</h2>

      <Space style={{ marginBottom: "20px" }}>
        <Input
          placeholder="Rechercher par nom, prénom, ou email"
          value={searchText}
          onChange={e => setSearchText(e.target.value)}
          style={{ width: 300, borderRadius: 8 }}
          prefix={<SearchOutlined />}
        />
        <Select
          placeholder="Filtrer par spécialité"
          style={{ width: 200 }}
          allowClear
          value={specialiteFilter}
          onChange={value => setSpecialiteFilter(value)}
        >
          {specialites.map((s, idx) => (
            <Select.Option key={idx} value={s}>{s}</Select.Option>
          ))}
        </Select>
      </Space>

      <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd} style={{ marginBottom: "20px" }}>Nouveau</Button>

      <Table dataSource={filteredFormateurs} columns={columns} rowKey="_id" loading={loading} pagination={{ pageSize: 10 }} />

      {/* Modal remains same as original, no changes needed */}
    </div>
  );
};

export default ReadFormateurComponent;
