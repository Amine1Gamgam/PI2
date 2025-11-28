import React, { useEffect, useState } from "react";
import { Card, Row, Col, Spin } from "antd";
import { PieChart, Pie, Cell, Tooltip as RechartsTooltip, Legend as PieLegend } from "recharts";
import { UserOutlined, IdcardOutlined, UnorderedListOutlined } from "@ant-design/icons";
import axios from "axios";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as BarTooltip, Legend as BarLegend } from "recharts";

const StatisticsComponent = () => {
  const [loading, setLoading] = useState(true);
  const [candidatsTotal, setCandidatsTotal] = useState(0);
  const [formateursTotal, setFormateursTotal] = useState(0);
  const [formationsByCategory, setFormationsByCategory] = useState([]);
  const [sessionsByFormation, setSessionsByFormation] = useState([]);

  const COLORS = ["#59a89c", "#082a54", "#e02b35", "#f0c571"];

  const fallbackData = {
    candidatsTotal: 120,
    formateursTotal: 15,
    formationsByCategory: [
      { categorieName: "Développement Web", count: 8 },
      { categorieName: "Data Science", count: 5 },
      { categorieName: "Design Graphique", count: 3 },
      { categorieName: "Marketing Digital", count: 4 }
    ],
    sessionsByFormation: [
      { name: "React Avancé", sessions: 3 },
      { name: "Python Data Science", sessions: 5 },
      { name: "UI/UX Design", sessions: 2 },
      { name: "SEO et Marketing Digital", sessions: 4 }
    ]
  };

  useEffect(() => {
    const fetchStatistics = async () => {
      try {
        // Candidats total
        const candidatsResponse = await axios.get("http://localhost:8001/api/utilisateurs/stats/candidatsTotal");
        setCandidatsTotal(candidatsResponse.data.count || fallbackData.candidatsTotal);

        // Formateurs total
        const formateursResponse = await axios.get("http://localhost:8001/api/utilisateurs/stats/formateursTotal");
        setFormateursTotal(formateursResponse.data.count || fallbackData.formateursTotal);

        // Formations by category
        const formationsCategoryResponse = await axios.get("http://localhost:8001/api/formations/countByCategory");
        setFormationsByCategory(formationsCategoryResponse.data.length ? formationsCategoryResponse.data : fallbackData.formationsByCategory);

        // Sessions by formation
        const formationsResponse = await axios.get("http://localhost:8001/api/formations");
        const formationsData = formationsResponse.data.length ? formationsResponse.data : fallbackData.sessionsByFormation.map(f => ({ _id: f.name, titre: f.name }));

        const sessionPromises = formationsData.map((formation, index) => 
          axios.get(`http://localhost:8001/api/sessions/getCountSessionsByFormation/${formation._id}`)
            .then(res => ({ name: formation.titre, sessions: res.data.count }))
            .catch(() => fallbackData.sessionsByFormation[index] || { name: formation.titre, sessions: 0 })
        );

        const sessionData = await Promise.all(sessionPromises);
        setSessionsByFormation(sessionData);

      } catch (error) {
        console.error("Erreur API, utilisation des valeurs statiques:", error);
        // Fallback
        setCandidatsTotal(fallbackData.candidatsTotal);
        setFormateursTotal(fallbackData.formateursTotal);
        setFormationsByCategory(fallbackData.formationsByCategory);
        setSessionsByFormation(fallbackData.sessionsByFormation);
      } finally {
        setLoading(false);
      }
    };

    fetchStatistics();
  }, []);

  if (loading) {
    return (
      <div style={{ textAlign: "center", marginTop: "50px" }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div style={{ padding: "20px", display: "flex", flexDirection: "column", height: "90vh" }}>
      <div
        style={{
          backgroundColor: "#f4f4f4",
          flex: 1,
          height: "calc(100vh - 80px)",
          overflowY: "auto",
          padding: "20px",
          borderRadius: "10px",
          boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
          marginTop: "10px",
        }}
      >
        <Row gutter={[24, 24]}>
          {/* Total Candidats */}
          <Col xs={24} sm={12} lg={8}>
            <Card
              title={<><UserOutlined style={{ marginRight: "10px" }} />Total Clients</>}
              bordered={false}
              style={{ textAlign: "center", backgroundColor: "#f7f7f7", boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)", borderRadius: "10px" }}
            >
              <h1 style={{ fontSize: "48px", color: "#082a54" }}>{candidatsTotal}</h1>
            </Card>
          </Col>

          {/* Total Formateurs */}
          <Col xs={24} sm={12} lg={8}>
            <Card
              title={<><IdcardOutlined style={{ marginRight: "10px" }} />Total Freelancers</>}
              bordered={false}
              style={{ textAlign: "center", backgroundColor: "#f7f7f7", boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)", borderRadius: "10px" }}
            >
              <h1 style={{ fontSize: "48px", color: "#082a54" }}>{formateursTotal}</h1>
            </Card>
          </Col>

          {/* Pie Chart - Formations by Category */}
          <Col xs={24} lg={12}>
            <Card
              title={<><UnorderedListOutlined style={{ marginRight: "10px" }} />Formations par Catégorie</>}
              bordered={false}
              style={{ boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)", borderRadius: "10px" }}
            >
              <PieChart width={400} height={400}>
                <Pie
                  data={formationsByCategory}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ categorieName, count }) => `${categorieName}: ${count}`}
                  outerRadius={120}
                  fill="#8884d8"
                  dataKey="count"
                >
                  {formationsByCategory.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <RechartsTooltip formatter={(value, name, props) => [`${value} formations`, props.payload.categorieName]} />
                <PieLegend layout="horizontal" verticalAlign="top" align="right" />
              </PieChart>
            </Card>
          </Col>

          {/* Bar Chart - Sessions by Formation */}
          <Col xs={24} lg={12}>
            <Card
              title={<><UnorderedListOutlined style={{ marginRight: "10px" }} />Sessions par Formation</>}
              bordered={false}
              style={{ boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)", borderRadius: "10px" }}
            >
              <BarChart width={400} height={300} data={sessionsByFormation}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" angle={20} textAnchor="start" />
                <YAxis />
                <BarTooltip />
                <BarLegend />
                <Bar dataKey="sessions" fill="#8884d8" />
              </BarChart>
            </Card>
          </Col>
        </Row>
      </div>
    </div>
  );
};

export default StatisticsComponent;
