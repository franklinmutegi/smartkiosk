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

if (!firebase.apps.length) {
  firebase.initializeApp(keys.firebaseConfig);
}

const CashSaleReport = ({ route }) => {
  const { transactionid, companyname, clientname } = route.params;

  const [selectedPrinter, setSelectedPrinter] = useState();
  const [data1, setDataItems] = useState([]);
  const [salesTotal, setSalesTotal] = useState(0);

  const data2 = data1.map((dataitem) => [
    dataitem.productid,
    dataitem.description,
    dataitem.sellingprice,
  ]);

  const tableHead = ["Product No.", "Description", "Unit Price"];
  const totalHead = ["", "Sales Total", salesTotal];
  const colWidths = [100, 100, 70];

  useEffect(() => {
    // fetch sales line items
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
      });

    // fetch totals
    const getTotalSale = async () => {
      let doc2 = await firebase
        .firestore()
        .collection(
          `systemsmartkiosk/${companyname}/sales/cashsales/${transactionid}`
        )
        .doc("totals")
        .get();

      if (doc2.exists) {
        setSalesTotal(doc2.data().salestotal || 0);
      }
    };
    getTotalSale();

    return () => unsubscribe();
  }, []);

  // Build HTML rows manually
  const tableRows = data1
    .map(
      (val) => `
      <tr>
        <td style="border: 1px solid black;">${val.productid}</td>
        <td style="border: 1px solid black;">${val.description}</td>
        <td style="border: 1px solid black;">${val.sellingprice}</td>
      </tr>`
    )
    .join("");

  // Full HTML template
  const htmlContent = `
    <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      </head>
      <body style="text-align: center; font-family: Helvetica;">
        <h2 style="font-size: 24px; font-weight: normal;">
          Receipt No: ${transactionid}
        </h2>
        <p>Welcome our esteemed customer, ${clientname}!</p>
        <table style="margin:auto; border: 1px solid black; text-align: center; width: 90%; border-collapse: collapse;">
          <thead>
            <tr style="border: 1px solid black;">
              <th style="border: 1px solid black;">Pro. Ref. No.</th>
              <th style="border: 1px solid black;">Name</th>
              <th style="border: 1px solid black;">Price</th>
            </tr>
          </thead>
          <tbody>
            ${tableRows}
            <tr>
              <td style="border: 1px solid black;">Customer</td>
              <td style="border: 1px solid black;">Total Sales</td>
              <td style="border: 1px solid black;">${salesTotal}</td>
            </tr>
          </tbody>
        </table>
        <p style="margin-top:20px;">Thank you for shopping with us. See you soon!</p>
      </body>
    </html>
  `;

  const print = async () => {
    await Print.printAsync({ html: htmlContent });
  };

  const printToFile = async () => {
    const { uri } = await Print.printToFileAsync({ html: htmlContent });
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
              ) : undefined}
            </>
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.name}>
            Customer Receipt No. {transactionid}
          </Text>
        </View>

        <View style={styles.card1}>
          <ScrollView>
            <Table borderStyle={{ borderWidth: 1, borderColor: "skyblue" }}>
              <Row
                data={tableHead}
                widthArr={colWidths}
                style={styles.content}
                textStyle={styles.name}
              />
              <Rows
                data={data2}
                widthArr={colWidths}
                style={styles.content}
                textStyle={styles.time}
              />
              <Row
                data={totalHead}
                widthArr={colWidths}
                style={styles.content}
                textStyle={styles.name}
              />
            </Table>
            <Text style={styles.name}>
              Thank you {clientname}. Please come again.
            </Text>
          </ScrollView>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: "center",
    backgroundColor: "rgba(0, 165, 0, 0.2)",
  },
  container1: {
    backgroundColor: "rgba(0, 165, 0, 0.34)",
    alignItems: "center",
    flex: 1,
  },
  content: {
    backgroundColor: "rgba(0, 165, 0, 0.25)",
    fontSize: 18,
  },
  time: {
    fontSize: 14,
    color: "white",
    justifyContent: "center",
    padding: 5,
  },
  name: {
    fontSize: 16,
    color: "white",
    padding: 5,
  },
  card: {
    backgroundColor: "rgba(0, 165, 0, 0.14)",
    borderRadius: 2,
    padding: 10,
    marginTop: 2,
    width: "98%",
    alignItems: "center",
  },
  card1: {
    backgroundColor: "rgba(0, 165, 0, 0.16)",
    borderRadius: 2,
    padding: 10,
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
    backgroundColor: "rgba(0, 165, 0, 0.49)",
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

export default CashSaleReport;
