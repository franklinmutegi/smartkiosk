import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  Dimensions,
  Platform,
  View,
  Text,
  Button,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import * as Print from "expo-print";
import { shareAsync } from "expo-sharing";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";

import firebase from "firebase/compat/app";
import "firebase/compat/firestore";
import "firebase/compat/storage";
import keys from "../context/keys.js";

const { width } = Dimensions.get("screen");

// ✅ Initialize Firebase safely
if (!firebase.apps.length) {
  firebase.initializeApp(keys.firebaseConfig);
}

export default function CashSaleReceipt({ route }) {
  const { transactionid, companyname, clientname } = route.params;

  const [selectedPrinter, setSelectedPrinter] = useState();
  const [data1, setDataItems] = useState([]);
  const [transactionId] = useState(transactionid);
  const [companyName] = useState(companyname);
  const [salesTotal, setSalesTotal] = useState(0);
  const [clientName] = useState(clientname);
  const [tableHtml, setTableHtml] = useState("");

  // 🔹 Convert sales items into HTML rows
  const buildTableRows = (items) => {
    return items
      .map(
        (val) => `
        <tr>
          <td style="border: 1px solid black;">${val.productid}</td>
          <td style="border: 1px solid black;">${val.description}</td>
          <td style="border: 1px solid black;">${val.sellingprice}</td>
        </tr>`
      )
      .join("");
  };

  // 🔹 Fetch sales + totals
  useEffect(() => {
    const unsubscribe = firebase
      .firestore()
      .collection(
        `systemsmartkiosk/${companyname}/sales/cashsales/${transactionid}`
      )
      .where("sellingprice", "!=", null)
      .onSnapshot((querySnapshot) => {
        const items = [];
        querySnapshot.forEach((documentSnapshot) => {
          items.push({
            ...documentSnapshot.data(),
            key: documentSnapshot.id,
          });
        });
        setDataItems(items);
        setTableHtml(buildTableRows(items));
      });

    async function getTotalSale() {
      const doc2 = await firebase
        .firestore()
        .collection(
          `systemsmartkiosk/${companyName}/sales/cashsales/${transactionId}`
        )
        .doc("totals")
        .get();

      if (doc2.exists) {
        let dataObj = doc2.data();
        setSalesTotal(dataObj.salestotal);
      }
    }
    getTotalSale();

    return () => unsubscribe();
  }, [companyname, transactionid, companyName, transactionId]);

  // 🔹 Full receipt HTML
  const html = `
    <html>
    <head>
      <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
    </head>
    <body style="text-align: center; font-family: Helvetica, sans-serif;">
      <h2 style="font-size: 24px; font-weight: normal;">Receipt No: ${transactionId}</h2>
      <p>Welcome our esteemed customer, ${clientName}!</p>
      <table style="margin:auto; border: 1px solid black; border-collapse: collapse; width: 400px;">
        <thead>
          <tr>
            <th style="border: 1px solid black;">Pro. Ref. No.</th>
            <th style="border: 1px solid black;">Name</th>
            <th style="border: 1px solid black;">Price</th>
          </tr>
        </thead>
        <tbody>
          ${tableHtml}
          <tr>
            <td style="border: 1px solid black;">Customer</td>
            <td style="border: 1px solid black;">Total Sales</td>
            <td style="border: 1px solid black;">${salesTotal}</td>
          </tr>
        </tbody>
      </table>
      <p>Thank you for shopping with us. See you soon!</p>
    </body>
    </html>
  `;

  // 🔹 Print + Share
  const print = async () => {
    await Print.printAsync({ html });
  };

  const printToFile = async () => {
    const { uri } = await Print.printToFileAsync({ html });
    console.log("File has been saved to:", uri);
    await shareAsync(uri, { UTI: ".pdf", mimeType: "application/pdf" });
  };

  const selectPrinter = async () => {
    const printer = await Print.selectPrinterAsync();
    setSelectedPrinter(printer);
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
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
                {`Selected printer: ${selectedPrinter.name}`}
              </Text>
            )}
          </>
        )}
      </View>

      {/* Instead of RenderHTML, just preview text for now */}
      <View style={styles.card1}>
        <ScrollView horizontal={true}>
          <Text>{`Receipt Preview for ${clientName}`}</Text>
        </ScrollView>
      </View>

      <StatusBar translucent backgroundColor="transparent" style="light" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "flex-start",
    backgroundColor: "rgba(0, 165, 0, 0.19)",
    alignItems: "center",
  },
  spacer: {
    height: 8,
  },
  printer: {
    textAlign: "center",
  },
  card: {
    backgroundColor: "rgba(0, 149, 248, 0.48)",
    borderRadius: 5,
    padding: 10,
    marginTop: 2,
    width: "98%",
    flexDirection: "row-reverse",
  },
  card1: {
    backgroundColor: "rgba(0, 149, 248, 0.48)",
    borderRadius: 5,
    padding: 10,
    marginTop: 2,
    width: "98%",
  },
  button: {
    backgroundColor: "rgba(0, 149, 248, 0.68)",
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
