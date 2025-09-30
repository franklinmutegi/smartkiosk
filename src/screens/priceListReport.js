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
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import { Table, Row, Rows } from "react-native-table-component";
import * as Print from "expo-print";
import { shareAsync } from "expo-sharing";

import firebase from "firebase/compat/app";
import "firebase/compat/firestore";
import "firebase/compat/storage";

import keys from "../context/keys.js";

const { width, height } = Dimensions.get("screen");

// ✅ Initialize Firebase (only if not already initialized)
if (!firebase.apps.length) {
  firebase.initializeApp(keys.firebaseConfig);
}

const PriceListReport = ({ route }) => {
  const { companyname } = route.params;

  const [selectedPrinter, setSelectedPrinter] = useState();
  const [data1, setDataItems] = useState([]);
  const [companyName, setCompanyName] = useState(companyname);

  const tableHead = ["Product No.", "Description", "Buying Price", "Selling Price"];
  const widthArr = [100, 100, 60, 60];
  const data2 = data1.map((item) => [
    item.productid,
    item.description,
    item.buyingprice,
    item.sellingprice,
  ]);

  // ✅ Build table rows for HTML string
  function buildTableRows() {
    return data1
      .map(
        (val) => `
        <tr>
          <td style="border: 1px solid black;">${val.productid}</td>
          <td style="border: 1px solid black;">${val.description}</td>
          <td style="border: 1px solid black;">${val.buyingprice}</td>
          <td style="border: 1px solid black;">${val.sellingprice}</td>
        </tr>
      `
      )
      .join("");
  }

  const html = {
    html: `
      <html>
        <head>
          <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
        </head>
        <body style="text-align: center; font-family: Helvetica Neue;">
          <h2 style="font-size: 30px; font-weight: normal;">
            Price List Report: ${companyName}
          </h2>
          <table style="margin:auto; border: 1px solid black; text-align: center; width: 400px; border-collapse: collapse;">
            <thead>
              <tr>
                <th style="border: 1px solid black;">Product No.</th>
                <th style="border: 1px solid black;">Description</th>
                <th style="border: 1px solid black;">Buying Price</th>
                <th style="border: 1px solid black;">Selling Price</th>
              </tr>
            </thead>
            <tbody>
              ${buildTableRows()}
            </tbody>
          </table>
          <p>Thank you!</p>
        </body>
      </html>
    `,
  };

  // ✅ Load data from Firestore
  useEffect(() => {
    const unsubscribe = firebase
      .firestore()
      .collection(`systemsmartkiosk/${companyName}/pricelist`)
      .onSnapshot((querySnapshot) => {
        const items = [];
        querySnapshot.forEach((doc) => {
          items.push({
            ...doc.data(),
            key: doc.id,
          });
        });
        setDataItems(items);
      });

    return () => unsubscribe();
  }, [companyName]);

  // ✅ Print functions
  const print = async () => {
    await Print.printAsync(html);
  };

  const printToFile = async () => {
    const { uri } = await Print.printToFileAsync(html);
    console.log("File has been saved to:", uri);
    await shareAsync(uri, { UTI: ".pdf", mimeType: "application/pdf" });
  };

  const selectPrinter = async () => {
    const printer = await Print.selectPrinterAsync(); // iOS only
    setSelectedPrinter(printer);
  };

  return (
    <View style={styles.root}>
      <View style={styles.container1}>
        {/* Print / Share Buttons */}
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
              {selectedPrinter ? (
                <Text style={styles.printer}>
                  {`Selected printer: ${selectedPrinter.name}`}
                </Text>
              ) : null}
            </>
          )}
        </View>

        {/* Report Title */}
        <View style={styles.card}>
          <Text style={styles.name}>Price List Report: {companyName}</Text>
        </View>

        {/* Table */}
        <View style={styles.card1}>
          <ScrollView horizontal={true}>
            <Table borderStyle={{ borderWidth: 1, borderColor: "skyblue" }}>
              <Row data={tableHead} widthArr={widthArr} style={styles.content} textStyle={styles.name} />
              <Rows data={data2} widthArr={widthArr} style={styles.content} textStyle={styles.time} />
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
    backgroundColor: "rgba(247, 156, 20, 0.34)",
  },
  container1: {
    backgroundColor: "rgba(166, 19, 224, 0.29)",
    alignItems: "center",
    flex: 1,
  },
  content: {
    backgroundColor: "rgba(247, 156, 20, 0.47)",
    fontSize: 18,
  },
  time: {
    fontSize: 14,
    fontWeight: "300",
    color: "white",
    justifyContent: "center",
    padding: 5,
  },
  name: {
    fontSize: 16,
    fontWeight: "500",
    color: "white",
    padding: 5,
  },
  card: {
    backgroundColor: "rgba(247, 156, 20, 0.58)",
    borderRadius: 2,
    padding: 5,
    marginTop: 2,
    width: "98%",
    alignItems: "center",
  },
  card1: {
    backgroundColor: "rgba(247, 156, 20, 0.49)",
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
    backgroundColor: "rgba(247, 156, 20, 0.78)",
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

export default PriceListReport;
