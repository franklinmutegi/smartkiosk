import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  Dimensions,
  ScrollView,
  Platform,
  View,
  Text,
  Button,
  TouchableOpacity,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import { Table, Row, Rows } from "react-native-table-component";

import { useWindowDimensions } from "react-native";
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
const storage = firebase.storage();

const StockListReport = ({ route }) => {
  const { companyname } = route.params;

  const [selectedPrinter, setSelectedPrinter] = useState();
  const [data1, setDataItems] = useState([]);
  const [companyName, setCompanyName] = useState(companyname);
  const [salesTotal, setSalesTotal] = useState(0);
  const [purchaseTotal, setPurchaseTotal] = useState(0);

  const tableHead = [
    "Product No.",
    "Description",
    "Current Stock",
    "Stock Buy Price",
    "Stock Sell Price",
  ];
  const widthArr = [100, 100, 60, 60, 60];

  // 🔑 Build HTML rows string
  const tableall = data1
    .map(
      (val) => `
        <tr>
          <td style="border: 1px solid black;">${val.productid}</td>
          <td style="border: 1px solid black;">${val.description}</td>
          <td style="border: 1px solid black;">${val.currentstock}</td>
          <td style="border: 1px solid black;">${val.stockbuyprice}</td>
          <td style="border: 1px solid black;">${val.stocksellprice}</td>
        </tr>`
    )
    .join("");

  // 🔑 HTML template
  const html = {
    html: `
      <html>
        <head>
          <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
        </head>
        <body style="text-align: center;">
          <h2>Stock List Report: ${companyName}</h2>
          <table style="margin:auto; border:1px solid black; border-collapse:collapse; text-align:center;">
            <thead>
              <tr>
                <th style="border:1px solid black;">Product No.</th>
                <th style="border:1px solid black;">Description</th>
                <th style="border:1px solid black;">Current Stock</th>
                <th style="border:1px solid black;">Stock Buy Price</th>
                <th style="border:1px solid black;">Stock Sell Price</th>
              </tr>
            </thead>
            <tbody>
              ${tableall}
              <tr>
                <td></td>
                <td>Grand Total</td>
                <td></td>
                <td>${purchaseTotal}</td>
                <td>${salesTotal}</td>
              </tr>
            </tbody>
          </table>
          <p>Thank you!</p>
        </body>
      </html>
    `,
  };

  // 🔑 Firestore listeners
  useEffect(() => {
    const unsubscribe = firebase
      .firestore()
      .collection(`systemsmartkiosk/${companyName}/stocklist`)
      .where("productid", "!=", null)
      .onSnapshot((querySnapshot) => {
        const items = [];
        querySnapshot.forEach((doc) => {
          items.push({ ...doc.data(), key: doc.id });
        });
        setDataItems(items);
      });

    const getTotalStock = async () => {
      const doc2 = await firebase
        .firestore()
        .collection(`systemsmartkiosk/${companyName}/stocklist`)
        .doc("stocktotal")
        .get();

      if (doc2.exists) {
        const dataObj = doc2.data();
        setPurchaseTotal(dataObj.stockbuytotal || 0);
        setSalesTotal(dataObj.stockselltotal || 0);
      }
    };
    getTotalStock();

    return () => unsubscribe();
  }, []);

  // 🔑 Print functions
  const print = async () => {
    await Print.printAsync(html);
  };

  const printToFile = async () => {
    const { uri } = await Print.printToFileAsync(html);
    console.log("File saved to:", uri);
    await shareAsync(uri, { UTI: ".pdf", mimeType: "application/pdf" });
  };

  const selectPrinter = async () => {
    const printer = await Print.selectPrinterAsync(); // iOS only
    setSelectedPrinter(printer);
  };

  // 🔑 Data for on-screen table
  const data2 = data1.map((d) => [
    d.productid,
    d.description,
    d.currentstock,
    d.stockbuyprice,
    d.stocksellprice,
  ]);

  const totalHead = ["", "Grand Total", "", purchaseTotal, salesTotal];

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
          {Platform.OS === "ios" && (
            <>
              <View style={styles.spacer} />
              <Button title="Select printer" onPress={selectPrinter} />
              <View style={styles.spacer} />
              {selectedPrinter && (
                <Text style={styles.printer}>
                  Selected printer: {selectedPrinter.name}
                </Text>
              )}
            </>
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.name}>Stock List Report: {companyName}</Text>
        </View>

        <View style={styles.card1}>
          <ScrollView horizontal={true}>
            <Table borderStyle={{ borderWidth: 1, borderColor: "skyblue" }}>
              <Row
                data={tableHead}
                widthArr={widthArr}
                style={styles.content}
                textStyle={styles.name}
              />
              <Rows
                data={data2}
                widthArr={widthArr}
                style={styles.content}
                textStyle={styles.time}
              />
              <Row
                data={totalHead}
                widthArr={widthArr}
                style={styles.content}
                textStyle={styles.name}
              />
            </Table>
          </ScrollView>
          <Text style={styles.name}>Thank You</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: "center",
    backgroundColor: "rgba(248, 70, 0, 0.34)",
  },
  container1: {
    backgroundColor: "rgba(248, 70, 0, 0.34)",
    alignItems: "center",
    flex: 1,
  },
  content: {
    backgroundColor: "rgba(248, 70, 0, 0.34)",
    fontSize: 18,
  },
  time: {
    fontSize: 14,
    color: "white",
    padding: 5,
  },
  name: {
    fontSize: 16,
    fontWeight: "500",
    color: "white",
    padding: 5,
  },
  card: {
    backgroundColor: "rgba(248, 70, 0, 0.34)",
    borderRadius: 2,
    padding: 5,
    marginTop: 2,
    width: "98%",
    alignItems: "center",
  },
  card1: {
    backgroundColor: "rgba(248, 70, 0, 0.34)",
    borderRadius: 2,
    padding: 5,
    paddingBottom: 30,
    marginTop: 2,
    width: "98%",
    alignItems: "center",
  },
  cardp: {
    backgroundColor: "transparent",
    borderRadius: 2,
    padding: 5,
    marginTop: 2,
    width: "98%",
    flexDirection: "row-reverse",
  },
  button: {
    backgroundColor: "rgba(248, 70, 0, 0.51)",
    borderRadius: 25,
    padding: 8,
    marginTop: 2,
    alignItems: "center",
    flexDirection: "row",
    marginLeft: 5,
  },
  loginButtonLabel: {
    fontSize: 12,
    color: "white",
  },
});

export default StockListReport;
