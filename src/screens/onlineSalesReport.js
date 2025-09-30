import React, { useState, useEffect } from "react";
import { StyleSheet, Dimensions, ScrollView, Platform, View, Text, Button, TouchableOpacity } from "react-native";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import DateTimePickerModal from "react-native-modal-datetime-picker";
import { Table, Row, Rows } from "react-native-table-component";
import * as Print from "expo-print";
import { shareAsync } from "expo-sharing";

import firebase from "firebase/compat/app";
import "firebase/compat/firestore";
import "firebase/compat/storage";
import keys from "../context/keys.js";

const { width, height } = Dimensions.get("screen");

if (!firebase.apps.length) {
  firebase.initializeApp(keys.firebaseConfig);
}
const storage = firebase.storage;

const OnlineSalesReport = ({ route }) => {
  const { companyname } = route.params;

  const [selectedDate, setSelectedDate] = useState(new Date());
  const [datePickerVisible, setDatePickerVisible] = useState(false);
  const [dueDate, setDueDate] = useState(new Date().toLocaleDateString());

  const [selectedPrinter, setSelectedPrinter] = useState();
  const [data1, setDataItems] = useState([]);
  const [salesTotal, setSalesTotal] = useState(0);

  const data2 = data1.map((dataitem) => [
    dataitem.productid,
    dataitem.description,
    dataitem.sellingprice,
    dataitem.salesstock,
    dataitem.salessellprice,
  ]);

  const tableHead = ["Product No.", "Description", "Selling Price", "Stock Sold", "Daily Sales"];
  const totalHead = ["", "Sales Total", "", "", salesTotal];
  const colWidths = [100, 100, 60, 50, 60];

  // Build table rows for HTML
  const buildTableRows = () => {
    return data1
      .map(
        (val) => `
        <tr>
          <td style="border:1px solid black;">${val.productid}</td>
          <td style="border:1px solid black;">${val.description}</td>
          <td style="border:1px solid black;">${val.sellingprice}</td>
          <td style="border:1px solid black;">${val.salesstock}</td>
          <td style="border:1px solid black;">${val.salessellprice}</td>
        </tr>`
      )
      .join("");
  };

  const buildHtml = () => ({
    html: `
      <html>
        <head>
          <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
        </head>
        <body style="text-align: center;">
          <h2 style="font-size: 30px; font-family: Helvetica Neue; font-weight: normal;">
            ${dueDate} Online-Sales Report: ${companyname}
          </h2>
          <table style="margin:auto; border:1px solid black; border-collapse:collapse; text-align:center; width:400px;">
            <thead>
              <tr>
                <th style="border:1px solid black;">Product No.</th>
                <th style="border:1px solid black;">Description</th>
                <th style="border:1px solid black;">Selling Price</th>
                <th style="border:1px solid black;">Stock Sold</th>
                <th style="border:1px solid black;">Daily Sales</th>
              </tr>
            </thead>
            <tbody>
              ${buildTableRows()}
              <tr>
                <td style="border:1px solid black;"></td>
                <td style="border:1px solid black;">Sales Total</td>
                <td style="border:1px solid black;"></td>
                <td style="border:1px solid black;"></td>
                <td style="border:1px solid black;">${salesTotal}</td>
              </tr>
            </tbody>
          </table>
          <p>Thank you!</p>
        </body>
      </html>
    `,
  });

  // Fetch sales data
  useEffect(() => {
    const yearmonth = selectedDate.getFullYear().toString() + (selectedDate.getMonth() + 1).toString();
    const today = selectedDate.getDate().toString();

    const unsubscribe = firebase
      .firestore()
      .collection(`systemsmartkiosk/${companyname}/dailysalesonline/${yearmonth}/${today}`)
      .where("salesstock", "!=", 0)
      .onSnapshot((querySnapshot) => {
        const items = [];
        querySnapshot.forEach((doc) => items.push({ ...doc.data(), key: doc.id }));
        setDataItems(items);
      });

    firebase
      .firestore()
      .collection(`systemsmartkiosk/${companyname}/dailysalesonline/${yearmonth}/${today}`)
      .doc("salestotal")
      .get()
      .then((doc) => {
        if (doc.exists) {
          setSalesTotal(doc.data().dailysalesselltotal || 0);
        } else {
          setSalesTotal(0);
        }
      });

    setDueDate(selectedDate.toLocaleDateString());
    return () => unsubscribe();
  }, [selectedDate]);

  const print = async () => {
    await Print.printAsync(buildHtml());
  };

  const printToFile = async () => {
    const { uri } = await Print.printToFileAsync(buildHtml());
    console.log("File saved to:", uri);
    await shareAsync(uri, { UTI: ".pdf", mimeType: "application/pdf" });
  };

  const selectPrinter = async () => {
    const printer = await Print.selectPrinterAsync();
    setSelectedPrinter(printer);
  };

  return (
    <View style={styles.root}>
      <View style={styles.container1}>
        <View style={styles.cardp}>
          <TouchableOpacity style={styles.button} onPress={print}>
            <MaterialCommunityIcons name="printer" color="white" size={16} />
            <Text style={styles.loginButtonLabel}>Print</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.button} onPress={printToFile}>
            <MaterialCommunityIcons name="share" color="white" size={16} />
            <Text style={styles.loginButtonLabel}>Share</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setDatePickerVisible(true)} style={styles.button}>
            <Text style={{ fontSize: 12, color: "white", margin: 5 }}>Select Date</Text>
            <MaterialCommunityIcons name="calendar-range-outline" color="white" size={15} />
          </TouchableOpacity>
          <DateTimePickerModal
            date={selectedDate}
            isVisible={datePickerVisible}
            mode="date"
            onConfirm={(date) => {
              setSelectedDate(date);
              setDatePickerVisible(false);
            }}
            onCancel={() => setDatePickerVisible(false)}
          />
          {Platform.OS === "ios" && (
            <>
              <View style={styles.spacer} />
              <Button title="Select printer" onPress={selectPrinter} />
              {selectedPrinter && <Text style={styles.printer}>{`Selected: ${selectedPrinter.name}`}</Text>}
            </>
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.name}>[{dueDate}] Online-Sales Report: {companyname}</Text>
        </View>

        <View style={styles.card1}>
          <ScrollView horizontal>
            <Table borderStyle={{ borderWidth: 1, borderColor: "skyblue" }}>
              <Row data={tableHead} widthArr={colWidths} style={styles.content} textStyle={styles.name} />
              <Rows data={data2} widthArr={colWidths} style={styles.content} textStyle={styles.time} />
              <Row data={totalHead} widthArr={colWidths} style={styles.content} textStyle={styles.name} />
            </Table>
          </ScrollView>
          <Text style={styles.name}>Thank You</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: "center", backgroundColor: "rgba(253, 0, 232, 0.34)" },
  container1: { backgroundColor: "rgba(253, 0, 232, 0.34)", alignItems: "center", flex: 1 },
  content: { backgroundColor: "rgba(253, 0, 232, 0.34)" },
  time: { fontSize: 14, color: "white", padding: 5 },
  name: { fontSize: 16, fontWeight: "500", color: "white", padding: 5 },
  card: { backgroundColor: "rgba(253, 0, 232, 0.34)", padding: 10, marginTop: 2, width: "98%", alignItems: "center" },
  card1: { backgroundColor: "rgba(253, 0, 232, 0.16)", padding: 10, paddingBottom: 30, marginTop: 2, width: "98%", alignItems: "center" },
  cardp: { flexDirection: "row-reverse", padding: 5, width: "98%" },
  button: { backgroundColor: "rgba(253, 0, 232, 0.56)", borderRadius: 25, padding: 8, marginLeft: 5, flexDirection: "row", alignItems: "center" },
  loginButtonLabel: { fontSize: 12, color: "white" },
});

export default OnlineSalesReport;
